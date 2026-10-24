# usage: python3 cycle.py [claimN K0]
# ships every lint-clean file in out/ (repo commit + claude-ops publish), optionally claims N rows as batches K0..
import json,glob,os,re,subprocess,sys,time,shutil
HP='/tmp/claude-0/-home-claude/29929374-0662-51a6-913a-60a86d980299/scratchpad/hp'
T3='/home/claude/top-3-hotels'; OPS='/home/claude/claude-ops'
TRAIL='\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01XsHHkpwPF2cALcgmNNac5z'
def sh(c,cwd=None): return subprocess.run(c,shell=True,cwd=cwd,capture_output=True,text=True)
GIT='git -c user.name=Claude -c user.email=noreply@anthropic.com'
N=int(sys.argv[1]) if len(sys.argv)>1 else 0; K0=int(sys.argv[2]) if len(sys.argv)>2 else 0
lint=sh(f'python3 {HP}/lint.py {HP}').stdout
badf={l.split()[0] for l in lint.splitlines() if l.endswith(']') or 'not valid JSON' in l}
files=[f for f in sorted(glob.glob(HP+'/out/*.json')) if os.path.basename(f) not in badf]
print(lint.strip().splitlines()[-1],'| shipping',len(files),'| held',sorted(badf))
tag=time.strftime('q%m%d-%H%M%S')
if files:
    for f in files: shutil.copy(f,T3+'/data/hotel-pages/')
    sh('git fetch -q origin main && git rebase -q origin/main',T3)
    sh('git add data/hotel-pages',T3)
    r=sh(f'{GIT} commit -qm "top3hotels: {len(files)} more hotel pages ({tag}){TRAIL}" && git push -q origin HEAD:main && git log --oneline -1',T3); print('top-3-hotels',r.stdout.strip(),r.stderr.strip()[-200:])
    json.dump([json.load(open(f)) for f in files],open(f'{OPS}/data/top3/queue/{tag}.json','w'),ensure_ascii=False)
sh('git pull -q --rebase origin main',OPS)
p=open(OPS+'/jobs/top3_publish.py').read(); p=re.sub(r"^FILES = .*$",f"FILES = {[tag+'.json'] if files else []}",p,flags=re.M); open(OPS+'/jobs/top3_publish.py','w').write(p)
c=open(OPS+'/jobs/top3_claim.py').read(); c=re.sub(r"^N, K0 = .*$",f"N, K0 = {N}, {K0 or 1}",c,flags=re.M); open(OPS+'/jobs/top3_claim.py','w').write(c)
sh('git add -A',OPS)
r=sh(f'{GIT} commit -qm "top3: publish {len(files)} pages ({tag}), claim {N}{TRAIL}" && git push -q origin HEAD:main && git rev-parse --short=7 HEAD',OPS)
sha=r.stdout.strip().splitlines()[-1] if r.stdout.strip() else ''; print('claude-ops',sha,r.stderr.strip()[-200:])
if not sha: sys.exit('push failed')
W=HP+'/../opswait.sh'
out=sh(f'bash {W} top3_publish {sha}').stdout
print('\n'.join(l for l in out.splitlines() if not l.startswith('live 200 OK'))[:1500])
pub=re.search(r'published (\d+)',out)
if files and pub and int(pub.group(1))==len(files):
    for f in files: shutil.move(f,HP+'/done/'+os.path.basename(f))
out=sh(f'bash {W} top3_claim {sha}').stdout; print(out[-600:])
if N:
    k=len(glob.glob(HP+'/wave*.json'))+1; rows=[]
    for f in sorted(glob.glob(OPS+'/out/top3_claim/batch*.json')):
        shutil.copy(f,HP+'/in/'); rows+=json.load(open(f))
    json.dump(rows,open(f'{HP}/wave{k}.json','w'),ensure_ascii=False); print('wave',k,'rows',len(rows))
