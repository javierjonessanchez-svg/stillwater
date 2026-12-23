# bash go.sh python workdir scale samples voxel   (grow, fuse, render, finish)
P=$1;D=$2;$P grow.py $D/g.npz;$P wood.py $D/g.npz $D/w.npz $5|tail -1
for m in z awake; do $P paint.py $D/g.npz $D/w.npz $D/t- $3 $([ $m = z ]&&echo 1||echo $4) $m 2>&1|grep "done\|traveller\|Error"; done;$P finish.py $D/t- awake $D/awake.png
