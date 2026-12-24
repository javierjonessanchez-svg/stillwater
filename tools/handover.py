"""Pass-down zip for the PC chat. python3 tools/handover.py <folder with private extras> <out.zip>
Fits over the owner's Stillwater-EVERYTHING folder. Only writes to 6-app-chat/ and docs/app-main/. Private: never commit the zip or the extras."""
import os,sys,zipfile,subprocess
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));X,OUT=sys.argv[1:3];TOP='Stillwater-EVERYTHING/'
if os.path.abspath(OUT).startswith(R+os.sep):sys.exit('Save the zip outside the repository.')
git=lambda *a:subprocess.check_output(['git','-C',R,*a],text=True)
if git('status','--porcelain').strip():sys.exit('Commit first, so the zip matches what is on main.')
files=[(os.path.join(R,f),'docs/app-main/'+f) for f in git('ls-files','notes','README.md','tools/CONTRACT.md').split()]
files+=[(os.path.join(d,f),'6-app-chat/'+os.path.relpath(os.path.join(d,f),X)) for d,_,fs in os.walk(X) for f in sorted(fs)]
with zipfile.ZipFile(OUT,'w',zipfile.ZIP_DEFLATED) as z:
    for p,n in files:z.write(p,TOP+n)
    z.writestr(TOP+'6-app-chat/VERSION.txt',git('log','-15','--date=short','--format=%h %ad %s'))
assert zipfile.ZipFile(OUT).testzip() is None
print(len(files)+1,'files',round(os.path.getsize(OUT)/1e6,1),'MB')
