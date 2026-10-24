# usage: opswait.sh <jobname> <sha7> ; waits until out/<job>.txt is from that commit
cd /home/claude/claude-ops
for i in $(seq 1 60); do
  git pull -q --rebase origin main 2>/dev/null
  if [ -f out/$1.txt ] && head -1 out/$1.txt | grep -q "commit $2" && grep -q '^# exit=' out/$1.txt; then cat out/$1.txt | cut -c1-300; exit 0; fi
  sleep 15
done
echo TIMEOUT; exit 1
