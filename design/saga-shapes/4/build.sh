cd $(dirname $0); rm -f ../app/saga/*.svg; python3 -I gen.py && python3 - <<'P'
s=open('src.css').read().replace('/*POLYS*/\n',open('polys.css').read());open('../app/saga.css','w').write(s);print(len(s))
P
cat ../app/saga/* | wc -c
