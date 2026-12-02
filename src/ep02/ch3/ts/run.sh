cd /home/user/ep02/ch2/ts
rm -f fr/*.tmp; mkdir -p fr
N=2054; C=$(( (N+5)/6 ))
for k in 0 1 2 3 4 5; do a=$((k*C)); b=$(( (k+1)*C )); [ $b -gt $N ] && b=$N; NODE_PATH=$(npm root -g) node rec2.js $a $b 30 fr > l_$k.txt 2>&1 & done
wait; echo EP02 $(ls fr | grep -c jpg$) / $N
