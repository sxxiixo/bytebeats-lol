// Floatbeat, 44100 Hz. Melody fades in over 6 s, kick enters at ~11.9 s
t||(a=b=d=e=1,h=hc=lp=mid=x=y=0,hv=1),
A='1111100000011111111111111111111111111111111111111111111000001111111001111111110001000000000000001111110000000000000000000111111111111001111110000000000000000000000000000000000',
M=A.split('').reduce((s,v)=>s+ +v,0)/175,
W=v=>A[floor(v*175/256)%175]-M,
n=1.26,

// lead
N=[1,1,1,7,7,7,8,8,8,8,10,12,12,12,10,10,3,3,3,8,8,[7.8,7.5,7.3,7.1][t>>10&3],7,7,7,7,15,10,10,10,7,7,5,5,5,12,12,12,15,15,15,15,12,12,10,10,12,12,0,0,0,8,8,8,7,7,7,7,3,3,0,0,3,3,1,1,1,7,7,7,8,8,8,8,10,12,12,12,10,10,3,3,3,8,8,[7.8,7.5,7.3,7.1][t>>10&3],7,7,7,7,15,10,10,10,7,7,5,5,5,17,17,17,15,15,15,15,12,12,11,11,12,12,8,8,8,20,20,18,19,19,19,19,17,17,15,12,13,12][t>>12&127],
c=a+=b+=(n*2**(N/12)-b)/811,

// funk bass
s=[3,3,3,[3,4][t>>13&1]][t>>14&3],
R=[1,s,5,[0,0,0,[-2,1][t>>13&1]][t>>14&3],1,s,5,[8,8,8,[10,12][t>>13&1]][t>>14&3]][t>>16&7],
g=d+=e+=(n*2**(R/12)-e)/413,

// harmony 1: a third below the melody, same timing and glide, trill held on one note
H=N%1?7:N,
hc+=hv+=(n*2**((H-{0:4,1:3,3:3,5:4,6:3,7:4,8:3,10:3,11:4}[H%12])/12)-hv)/811,
V=v=>sin(2*PI*v)+.35*sin(4*PI*v)+.15*sin(6*PI*v),
chord=V(hc/256)*.6,

// sub bass, bouncing on the off-beat
h+=54.25*2**(R/12)/44100,
w=t%16384/44100,
sub=sin(2*PI*h)*min(1,w*60)*(t&8192?1:.55)*min(1,(16384/44100-w)*150),

// BIG punchy drums, entering at ~11.9 seconds
D=t>=524288,

// Deep kick with pitch drop and transient click
kt=t%16384/44100,
ke=D?exp(-kt*17):0,
kp=2*PI*(42*kt+115/24*(1-exp(-24*kt))),
kick=D?(
 sin(kp)*ke*1.65+
 sin(2*PI*180*kt)*exp(-kt*75)*.65+
 sin(2*PI*48*kt)*exp(-kt*9)*.65
):0,

// Heavy snare, alternating backbeat
st=(t%32768-8192)/44100,
se=D&&st>=0?exp(-st*19):0,
noise=sin(t*12.9898)*sin(t*78.233)*sin(t*.0173),
snare=D?(
 noise*se*1.15+
 sin(2*PI*185*st)*se*.9+
 sin(2*PI*95*st)*(st>=0?exp(-st*25):0)*.65
):0,

// Wide clap with multiple reflections
clap=D&&st>=0?(
 noise*(
 exp(-abs(st-.008)*180)+
 exp(-abs(st-.021)*155)+
 exp(-abs(st-.038)*125)
 )*.48
):0,

// Original chopped bass / snare texture
sn=D?(A[(g*175>>8)%175]/2+
 (A[(g/2*175>>8)%175]/3-1))*
 (-(t+'23155522227744440015552222774422'[t>>12&31]*4196)>>7&256)/230:0,

gate=(-(t+'23155522227744440015552222774422'[t>>12&31]*4196)>>7&256)/256,

lp+=((W(g)*.5+W(g/2)*.4)*gate-lp)*.3,

// Kick-driven mix ducking
duck=D?1-.22*exp(-kt*20):1,

// Kick +10 dB, snare stays controlled
kickBoost=kick*3.162,

// Hardtekk section from the first bar after 23 s (~23.8 s)
T=t>=1048576,

// distorted kick: fast pitch drop into a long low tail
tk=T?tanh(5*sin(2*PI*(50*kt+6*(1-exp(-35*kt))))*exp(-kt*4))*min(1,kt*1500)*min(1,(16384/44100-kt)*200):0,

// one shared 16-step groove for bass and harmony (notes unchanged)
gu=t%4096/44100,
G='0110011101101011'[t>>12&15]*min(1,gu*400)*min(1,(4096/44100-gu)*400)*exp(-gu*7),

low=sin(2*PI*h)*.55,
mid+=(tanh(W(g)*4)-mid)*.22,
high=(W(g*2)-.5*W(g*4))*.22,
tbass=(low+mid*.45+high)*G,

duck=T?1-.6*exp(-kt*11):duck,

mix=(W(c)*.42+
 (D?sn*.546+snare*.65+clap*.48:lp*.55)+
 (T?chord*.55*G+tbass:chord*.32+sub*.3))*duck+
 (T?tk*.8:kickBoost*.546),

y=mix-x+.997*y,
x=mix,
tanh(y*1.15)*.9*min(1,t/264600)
