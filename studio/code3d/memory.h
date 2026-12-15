void camp(){
 night=true;background(0,350,248,112);
 terrain(0,true);
 for(int i=0;i<3;i++){
  Mat a=tr({(i-1)*271.f,0,-166.f-i*53});
  rod(a,{},Y*99,83,80,M(0x764a28),25);
  rod(a,Y*83,Y*171,110,1,M(0x47291b),33);
  for(int j=0;j<30;j++){
   Mat b=a*ry(j*D/30);
   rod(b,{0,86,110},{0,157,16},4,2,M(0x603c2b));
   if(j%3==0)rod(b,Z*85,{0,90,85},4,3,bronze);
  }
  ball(a,{0,32,78},{21,43,4},M(0xff8a31,.1,.47));
 }
}
void axe(Mat a){
 rod(a,{0,-35,0},{0,90,0},2.72,2.71,bronze);
 for(int i=0;i<7;i++)ring(a,{0,23.f+i*8,0},2.79,2.79,.65,gold,16);
 for(float s:{-1.f,1.f}){
  for(float b:{-1.f,1.f})mesh(a,silver,14,21,[&](float x,float y){
   float q=y*2-1;
   return Vert{{s*(1+x*(38-10*q*q)),75+q*(7+20*x),b*(4-x*x*4)},V{s*.3f*x,q*.2f,b}.unit()};
  });
  path(a,{s*29,48,0},{s*42,60,0},{s*42,86,0},{s*29,102,0},.87,.86,ivory);
  path(a,{s*1,75,4},{s*19,76,4},{s*18,89,3},{s*24,91,2},1.6,.65,gold);
 }
 disc(a,{0,75,4},6,gem);
}
void bug(Mat a){
 M shell(0x100d19,.48);
 ball(a,{},{4.7,3.4,5.7},shell);dot(a,{0,-.3,5.3},2.9,ink);
 for(float s:{-1.f,1.f}){
  ball(a,{s*1.84f,1.7,-.6},{2.05,2,4.7},shell);
  for(int j=-1;j<=1;j++){
   V q{s*6,1.5f,j*4.f+.85f*sinf(27*t+j)};
   rod(a,Z*(j*2),q,.6,.47,ink);rod(a,q,q+V{s*1.74f,-5,2.f*j},.53,.19,ink);
  }
  path(a,{0,0,7},{s*2,2,8},{s*3,3,10},{s*4,3,11},.29,.1,hair);
 }
}
void nap(float v){
 float wake=sm(6,7.32,v);
 Mat k=tr({22,86,0})*ry(-.26);
 person(k,1,-.21,.29f,{-31,-42,14},{31,-42,19},1,true,.27+sm(4.1,4.5,v)*.5,.74);
 Mat a=tr({-10-14*wake,37+11*wake,34})*rz(-1.26+.68*wake)*ry(-.23f+.73f*wake);
 Mat b=a*tr({0,-25,0});
 torso(b,3);legs(b,3);arm(b,3,1,{31,-26,9},{25,-49,19});
 face(a*rx(.06+.78*wake),3,1-sm(6,6.41,v),wake,sm(6.78,7.3,v));
 axe(tr({-92,38,-22})*rz(-.35));
 ball({}, {33,26,37},{15,12,14},cloth(1));
 float c=sm(.16,2.96,v);V p{44-9*c,30+3*c-2*sm(2.69,3.43,v),49.5f};
 bug(tr(p)*rx(1.34)*ry(-.74)*size(.56));
}
void forest(int shot){
 float v=u+(shot==4?6:0);
 if(v<7.38){
  if(v<2.39){camera({-68+35*v,110,280},{0,77,21},225-17*v);}
  else if(v<3.81){camera({61-10*(v-2.4f),60,104},{36,32,50},64-16*(v-2.4));}
  else if(v<6){camera({-47+17*(v-4),107,86},{22,111,4},65-6*(v-3.8));}
  else {float b=sm(6.61,7.26,v);camera({-48+26*b,63,156},{-14+38*b,44-9*b,36},93+17*b);}
  camp();nap(v);
  if(v>3.81&&v<6){
   V dr={24,111-10*sm(3.82,5.89,v),14.3f};
   ball({},dr,{.52,1.11,.53},M(0xd5e4ed,.33,.27));
  }
  shade();particles(58);
  if(v<.46)flash=white*(.62*sm(.46,0,v));
 }else{
  float a=sm(7.42,9.28,v),p=sm(7.98,9.53,v);
  camera({36-87*p,138-24*p,407},{-17,126,0},361-8*sm(10.1,12,v),-.083+.08*a);
  camp();
  Mat k=tr({51,88,7})*ry(-.94);
  person(k,1,-.16,.18+.71*p,{-22,-39,26},{18,-39,31},1,false,.54,.09);
  Mat b=tr({-44,88+76*a,1})*ry(.64f);
  V h={-36+12*p,-39+74*p,11};
  legs(b,3,1-a);torso(b,3);
  arm(b,3,-1,{-54,-11+23*p,12},h);
  arm(b,3,1,{47,-21+21*p,8},{72,-32+13*p,16},true);
  clothwave(b*tr({-16,0,0}),saffron,79,18);
  face(b*tr({0,24,0})*ry(.35)*rx(.68-.42*a),3,0,1,1);
  axe(b*tr(h)*ry(-.52)*rz(.18-.083*p)*size(.72));
  point(b.pt({0,25,27}),69,{1,.39,.04});
  shade();particles(152);flash=V{1,.58,.27}*(.64*sm(9.9,9.5,v)*sm(9.4,9.53,v));
 }
}
void cow(Mat a,float v){
 M coat(0xe5d5be),spot(0x6c5147);
 ball(a,{},{62,33,29},coat,28);
 for(float s:{-1.f,1.f}){
  for(float h:{-1.f,1.f}){
   V hip={s*36,-8,h*14};V knee=hip+V{12*v,-32,0},foot=knee+V{-9+27*v,-35,-11*v};
   limb(a,hip,knee,10,5,coat);limb(a,knee,foot,5,4.8,coat);
   ball(a,foot,{7,6,5.9},ink);
  }
  ball(a,{s*21,6,23},{14,13,s>0?6.f:9.f},spot);
 }
 path(a,{-48,7,0},{-68,8,6},{-60,-40,8},{-74,-58,7},2.5,1.8,coat);
 ball(a,{-74,-58,7},{4,9,4},spot);
 ball(a,{40,17,0},{24,28,24},coat);
 Mat b=a*tr({62,25-29*v,0})*ry(.86)*rx(.41+.2*v);
 ball(b,{},{19,21,22},coat);
 for(float s:{-1.f,1.f}){
  ball(b,{s*21,5,0},{13,4,6},spot);
  path(b,{s*11,11,0},{s*22,21,0},{s*20,32,0},{s*17,35,0},4,.15,ivory);
  dot(b,{s*11,4,16},2.8,hair);
 }
 ball(b,{0,-8,23},{13,10,11},coat);ball(b,{0,-8,31},{11,6,4},spot);
 for(float s:{-1.f,1.f})dot(b,{s*5,-7,34},1.6,ink);
 path(a,{46,30,21},{53,0,33},{54,-21,25},{54,-24,13},2.3,2.2,crimson);
 dot(a,{54,-26,13},6,gold);
}
void village(int shot){
 if(shot==5){
  if(u<1.48){
   camera({56+u*40,139,293},{22,109,0},275-49*u);camp();
   archer(tr({-13,163,0})*ry(.22),1,sm(-.27,.88,u),u-1.22,.08);
  }else if(u<4.44){
   float a=sm(2.04,2.83,u),r=sm(1.8,3.55,u),p=sm(3.35,4.11,u);
   camera({31-97*a,92+36*a,312},{15,73+8*a,0},308+33*a);
   camp();
   cow(tr({0,81-45*a,-20})*rx(.92*a)*rz(-.19*a),a);
   for(int j=0;j<49;j++){
    float x=rnd(j+14)*150-75,z=rnd(j+92)*24+31;
    Mat l=tr({x,-4,z})*rz(.79*sin(j*3+t));
    ball(l,{0,20,0},{10,24+rnd(j)*15,8},M(0x334f28),12);
   }
   if(u<1.86)shaft(tr({-142+441*(u-1.48),59,33}),1,.05);
   Mat b=tr({-314+366*r,141+4*sin(22*t)*(1-p),43})*ry(1.18-2.26*p)*size(.86);
   person(b,4,.17-.28*p,.5-.56*p,{-44,-18,22},{49,-22,29},0,false,0,1,0,true,(1-p)*sinf(t*12));
  }else if(u<5.16){
   camera({-23,144,206},{-17,155,0},195-15*(u-4.4));camp();
   Mat b=tr({9,149,0})*ry(-.65);legs(b,4);arm(b,4,1,{37,-34,0},{18,-52,11});
   torso(b,4);face(b*tr({0,25,0})*ry(-.27),4,0,1,.22);
   Mat r=tr({9,149,0})*ry(P);arm(r,4,1,{34,0,-8},{55,8,-12},true);
  }else{
   camera({39-42*(u-5.15),179,154},{0,186,3},89-31*(u-5.15));camp();
   Mat a=tr({0,160,0})*ry(.62);
   torso(a,1);face(a*tr({0,25,0})*rx(-.1),1,0,-.56);
  }
  shade();particles(54);
  return;
 }
 if(u<1.55){
  camera({53-30*u,87,183},{4,54,0},170-8*u);camp();
  Mat a=tr({-9,76,1})*size(.49);legs(a,6);torso(a,6);
  ball(a,{0,-29,0},{27,35,22},crimson,27);ball(a,{0,29,-6},{16,18,14},hair);ball(a,{0,42,-16},{10,11,10},hair);
  for(float s:{-1.f,1.f})arm(a,6,s,{s*29,-10,23},{s*10,17,15});
  face(a*tr({0,23,0})*rx(.31),6,1,-.4);
  for(float s:{-1.f,1.f})ball(a,{s*5,18,13},{.81,3,1},ivory);
 }else if(u<3.08){
  camera({-27,104,277},{6,77,0},263);camp();
  person(tr({-48,75,-6})*size(.46),6,.42,.19,{-10,19,12},{10,19,13},0,false,1);
  float v=sm(1.51,2.57,u);
  Mat a=tr({43,161-80*v,0})*ry(-.29)*rz(.19*v);
  person(a,1,-.24,.2+.45*v,{-42,-55-14*v,24},{19,-44,22},v);
 }else if(u<4.42){
  camera({41-26*(u-3),49,105},{0,22,10},83);camp();
  Mat a=tr({0,37,10})*size(2.19)*rz(-.09);
  arm(a,1,1,{34,24,4},{0,0,0});
  for(int j=0;j<19;j++)dot(a,{rnd(j)*9-3,-4+rnd(j+1)*3,3},1.38,M(0x55351b));
  for(int j=0;j<4;j++){
   float v=sm(3.2,3.8,u);float x=-4+j*5;
   if(v>0){
    rod({},{x,32,19},{x,32-v*(13+j),19},.76,.35,M(0xffbb18,.33,.63));
    ball({},{x,31-v*(14+j)-sq(fmodf(u*1.8+j*.19,1.f))*19,19},{1,2,1},M(0xffb925,.61,.76));
   }
  }
 }else{
  float q=sm(4.45,5.35,u);
  camera({-77+55*q,146,229},{0,67,2},270-20*q);camp();
  person(tr({47,85,-31})*ry(-.69),1,-.18,.42,{-28,-49,23},{24,-32,26},1);
  Mat a=tr({-26,-22+47*q,31})*ry(.6)*rx(-.88)*size(1.62);
  face(a,7,.11,1,.67);
  for(int i=0;i<19;i++){
   V p{-26,4,34};V d{cosf(i*2.4f),0,sinf(i*2.4f)};
   for(int j=0;j<5;j++){
    V e=p+d*(q*(17+rnd(i*9+j)*11))+d.cross(Y)*(q*12*sin(i*7+j*4));
    rod({},p,e,1.83,1.52,M(0xff9114,.24,1.7));p=e;
   }
  }
  halo(a.o,95,{.43,.19,.07});point(a.o+Y*17,128,{1,.51,.13});
 }
 if(u<4.45){
  V p=u<1.55?V{14,1,34}:V{0,1,11};
  for(int j=0;j<8;j++)ball({},p+V{11*cosf(j),1,6*sinf(j)},{14,1.14,10},M(0xffc82d,.32,.42));
  Mat b=tr(p+V{-18,9,-7})*rz(-1.7);
  ball(b,{},{9,10,9},gold);ring(b,Y*9,6,6,1.36,gold);
 }
 shade();particles(66);
}
