cd /home/user/ep02/ch3/ts
rm -f fr/*.tmp; mkdir -p fr
N=2097; W=${W:-8}; C=$(( (N+W-1)/W ))
for k in $(seq 0 $((W-1))); do ( a=$((k*C)); b=$(( (k+1)*C )); [ $b -gt $N ] && b=$N; sleep $((k*4)); NODE_PATH=$(npm root -g) timeout 840 node rec3.js $a $b 30 fr > l_$k.txt 2>&1 ) & done
wait; echo CH3 $(ls fr | grep -c jpg$) / $N
