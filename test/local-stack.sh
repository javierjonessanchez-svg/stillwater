#!/bin/bash
# local copy of the Supabase stack: Postgres, sign-in, API, one gateway on 4400
cd "$(dirname "$0")"; B=/usr/lib/postgresql/16/bin; D=/var/lib/postgresql/stillwater-test; S=test-secret-that-is-long-enough-for-hs256-ok
if [ ! -d $D ]; then mkdir -p $D; chown postgres $D; 
su postgres -c "$B/initdb -D $D -A trust -U postgres >/dev/null"; fi
su postgres -c "$B/pg_ctl -D $D -o '-p 5544 -k /tmp' -l $D/log -w start" >/dev/null
P="psql -h 127.0.0.1 -p 5544 -U postgres -qAt"
$P -c "create role anon nologin;create role authenticated nologin;create role service_role nologin bypassrls;create role authenticator login noinherit;grant anon,authenticated,service_role to authenticator;create role supabase_auth_admin login createrole;create schema auth authorization supabase_auth_admin;alter role supabase_auth_admin set search_path=auth;grant usage on schema auth to anon,authenticated,postgres;alter default privileges in schema public grant all on tables to anon,authenticated;alter default privileges in schema public grant all on functions to anon,authenticated" 2>&1 | grep -v exists
export GOTRUE_DB_DRIVER=postgres DATABASE_URL="postgres://supabase_auth_admin@127.0.0.1:5544/postgres?sslmode=disable" GOTRUE_DB_DATABASE_URL="postgres://supabase_auth_admin@127.0.0.1:5544/postgres?sslmode=disable" GOTRUE_JWT_SECRET=$S GOTRUE_JWT_AUD=authenticated GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated GOTRUE_JWT_EXP=${JWT_EXP:-3600} GOTRUE_API_HOST=127.0.0.1 PORT=9999 GOTRUE_API_PORT=9999 API_EXTERNAL_URL=http://localhost:4400/auth/v1 GOTRUE_SITE_URL=http://localhost:4199 GOTRUE_MAILER_AUTOCONFIRM=true GOTRUE_EXTERNAL_EMAIL_ENABLED=true GOTRUE_PASSWORD_MIN_LENGTH=10 GOTRUE_LOG_LEVEL=warn
(cd gotrue && ../auth migrate >../mig.log 2>&1); (cd gotrue && nohup ../auth serve >../auth.log 2>&1 &)
$P -v ON_ERROR_STOP=1 -f /home/user/stillwater/supabase/setup.sql && $P -v ON_ERROR_STOP=1 -f /home/user/stillwater/supabase/setup.sql && echo "sql ok twice"
printf 'db-uri="postgres://authenticator@127.0.0.1:5544/postgres"\ndb-schemas="public"\ndb-anon-role="anon"\njwt-secret="%s"\nserver-port=3010\n' $S > pr.conf
nohup ./postgrest pr.conf > pr.log 2>&1 &
cat > gw.cjs <<'J'
const http=require('http');http.createServer((q,r)=>{const h={'access-control-allow-origin':'*','access-control-allow-headers':'*, authorization, apikey, content-type, prefer','access-control-allow-methods':'*, PATCH, DELETE, PUT'};if(q.method==='OPTIONS'){r.writeHead(204,h);return r.end()}
const a=q.url.startsWith('/auth/v1'),o=http.request({host:'127.0.0.1',port:a?9999:3010,path:q.url.slice(8)||'/',method:q.method,headers:q.headers},s=>{r.writeHead(s.statusCode,{...s.headers,...h});s.pipe(r)});o.on('error',()=>{r.writeHead(502,h);r.end()});q.pipe(o)}).listen(4400,'127.0.0.1')
J
nohup node gw.cjs >gw.log 2>&1 &
sleep 3; curl -s localhost:4400/auth/v1/health; tail -2 mig.log auth.log pr.log
