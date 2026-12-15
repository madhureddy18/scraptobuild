M skin(int id){return id==10?M(0x4d3156):id==8?M(0xc25a24):id==2?M(0x468cdf):id==1?M(0xa95532):id==0?M(0xd17a48):M(0xc77d52);}
M jewel(int id){return id==1?gem:blue;}
M cloth(int id){return id==9?saffron:id==10?crimson:id==8?M(0xd3401b,.12):id==1?crimson:id==0?skyblue:id==2?M(0xffbf19,.24):id==3?saffron:ivory;}
void crown(Mat a,int id){
 bool sun=id==1;
 M stone=jewel(id);
 float h=sun?17:13;
 rod(a,{0,1,0},{0,h,0},14.9,6.5,bronze,48);
 for(int i=0;i<5;i++)ring(a,{0,float(i)*1.33f,0},15-i*.45,15-i*.45,i%2?.49:.92,i==1?bronze:gold);
 ball(a,{0,h-2,0},{8,6,8},gold,34);ring(a,{0,h,0},8,8,.7,lightgold);
 for(int i=0;i<16;i++){
  Mat b=a*ry(i*D/16);
  path(b,{0,3,14},{0,13,14},{0,h-2,6},{0,h+3,5},1.72,.41,gold);
  dot(b,{0,3,14.8},.93,i%2?lightgold:stone);
  if(i%2==0){
   Mat w=b*tr({0,7,12})*rx(-.27);
   ball(w,{},{2.6,5.8,1.4},lightgold);ball(w,{0,0,1.3},{1.64,4,.64},bronze);
   dot(w,{0,1,1.8},1.1,stone);
  }
 }
 rod(a,{0,h,0},{0,h+6,0},5,1,gold,26);
 ring(a,{0,h+4,0},2,2,.61,bronze);dot(a,{0,h+6,0},1.53,stone);
 for(float s:{-1.f,1.f}){
  Mat b=a*ry(s*1.26)*tr({0,0,15});
  if(sun)for(int j=0;j<13;j++){
   Mat p=b*rz(j*D/13);rod(p,{0,3,0},{0,j%2?7.f:10.f,-1},1.2,0,lightgold);
  }else for(int i=0;i<5;i++){
   Mat p=b*rz(s*(.2+i*.26));ball(p,{0,6,0},{1.8,7.4,.75},gold);
   ball(p,{0,6,.61},{.65,5,.48},i%2?blue:lightgold);
  }
  disc(b,{},5,gold);disc(b,{0,0,1.7},3.25,stone);
 }
 Mat b=a*tr({0,1.5,15.4});
 for(float s:{-1.f,1.f})path(b,{0,-5,0},{s*8,-1,-1},{s*5,6,0},{0,13,-3},1.1,.49,lightgold);
 ball(b,{0,3,-.5},{4.2,7,1.25},gold);
 ball(b,{0,3,1},{2.81,5.4,1.72},stone,24);
 if(id==2){
  Mat fe=a*tr({-2,10,5})*rz(.56f+.07f*sin(t*3));
  rod(fe,{},Y*32,.61,.19,gold);
  for(int i=0;i<22;i++)for(float s:{-1.f,1.f}){
   float q=7+i;path(fe,{0,q,0},{s*7,q+2,0},{s*9,q+6,0},{s*(6+3*sinf(i*.22f)),q+10,1},.75,.14,i%3?M(0x088c77,.41):M(0x99d539,.33),5);
  }
  for(int i=0;i<4;i++)ball(fe,{0,28.f+i*.25f,i*.72f},{6.f-1.34f*i,9.f-2*i,1},i==0?gold:i==1?M(0x18b1aa):i==2?blue:hair);
 }
}
void face(Mat a,int id,float close=0,float anger=0,float force=0){
 bool old=id==3||id==4, woman=id>=5&&id!=8&&id!=10,beard=id==1||id==10||old;
 M sk=skin(id),locks=(old||id==5)?whitehair:hair;
 float m=woman?.94:1;
 auto pointface=[&](float a,float h){
  float w=sqrtf(max(.00001f,1-h*h)),x=12.45f*w*sinf(a)*(1-.195*sm(.2,.88,-h))*m;
  float y=h*16+1;
  float z=cosf(a)*12*w;
  if(cosf(a)>0){
   float mid=expf(-sq(x/3.f)),absx=abs(x);
   z+=powf(cosf(a),.55f)*(1.16f+1.03f*sm(.2,.77,-h)+1.13f*expf(-sq((absx-6)/4.1f)-sq((y+2.4f)/3.1f))
    -1.32f*expf(-sq((absx-5)/3.6f)-sq((y-1.8f)/1.85f))
    +1.22f*expf(-sq((absx-5)/4.f)-sq((y-4)/1.45f))
    +mid*(1.7f*expf(-sq((y-1)/5.f))+2.94f*expf(-sq((y+3.16f)/1.73f)))
    +1.72f*expf(-sq(x/5.3f)-sq((y+10.8f)/2.33f)));
  }
  return V{x,y,z};
 };
 mesh(a,sk,100,71,[&](float f,float v){
  float q=f*D,y=(v*2-1)*.999f;V p=pointface(q,y);
  V n=(pointface(q+.003,y)-pointface(q-.003,y)).cross(pointface(q,y+.001)-pointface(q,y-.001)).unit();return Vert{p,n};
 });
 ball(a,{0,1,-4},{13.78,17,12.7},locks,28);
 if(old||id==5||id==9||id==0)ball(a,{-1,14,-8},{8.6,7.8,8.4},locks,24);
 for(float s:{-1.f,1.f}){
  ball(a,{s*11.9f,-1,0},{2.45,4.26,2.8},sk);
  ball(a,{s*12.18f,-1,1.65},{1.6,2.8,1.36},M(id==2?0x1d4274:0x8f4228));
  for(int j=0;j<5;j++){
   float x=9.4-j*1.58;
   path(a,{s*x,10,3.f-j*2.4f},{s*(16-j*1.f),2,3.f-j*3},{s*(12+2*sinf(t*3+j)), -8,-10.f-j*2},{s*(10+3*cosf(t*4+j)), -22.f-j*3,-22.f-j*2+3*sinf(t*2+j)},3.20,.12,locks,12);
  }
  if(!old&&id!=5){
   Mat b=a*tr({s*13,-5,2})*rz(s*(.10+.18*sin(t*4)));
   disc(b,{},1.84,gold);ring(b*tr({0,-3.52,0})*rx(P/2),{},id==1?3.46:2.09,3.27,.7,gold,22);
   dot(b,{0,-6.7,0},1.33,id==1?lightgold:blue);
   if(id==1)halo(b.pt({0,-6,1}),5,{.39,.164,.015});
  }
  // kohl lined eyes
  Mat b=a*tr({s*5.02f,1.24f,11.27f})*ry(s*.32f)*rz(s*(.083+.135*anger));
  float op=max(0.f,1-close),r=woman?1.22:1;
  if(op>.02){
   ball(b,{0,0,0},{3.5f,1.76f*op*r,1.16f*op},ink,26);
   ball(b,{0,-.07f,.13f},{3.19f,1.43f*op*r,1.14f*op},ivory,28);
   if(force>=0){
    ball(b,{-s*.26f,0,.97f*op},{1.30f,1.38f*op,.66f*op},M(0x54261b),20);
    ball(b,{-s*.26f,0,1.36f*op},{.88f,1.07f*op,.37f*op},ink);
    dot(b,{-s*.26f-.39f,.43f*op,1.7f*op},.251f*op,M(0xffefcb,0,.66));
   }
   if(force>.01){
    V c=id==0?V{.08,.68,1}:V{1,.36,.021};
    halo(b.pt(Z*1.6),4,c*force);halo(b.pt(Z*1.6),11,c*(.72*force),.083);
   }
  }
  path(b,{-3.4,0,.5},{-1.34f,op*2.25f,1.54f},{1.83f,op*2.05f,1.3f},{3.76f,0,.23f},.39,.15,ink);
  path(b,{-s*3.71f,2.61f-.87f*anger,1.76f},{-s*1.52f,3.41f,2.03f},{s*2.22f,3.64f,1.37f},{s*4.38f,2.4f,-.44f},woman?.49f:1.07f,.11f,locks,12);
  ball(a,{s*1.42f,-3.75f,14.53f},{1.41,1.01,1.34},sk);
  ball(a,{s*1.49f,-4.23f,15.48f},{.71,.32,.45},M(id==2?0x11244c:0x571b19));
  if(beard){
   path(a,{s*10.3f,2,6.2},{s*11,-7,5},{s*7,-13,8.6},{0,-13,8.9},1.6,3.7,locks,13,12);
   path(a,{0,-5.51f,13.24},{s*3,-5,14},{s*4,-7,13},{s*7,-7.96f,11.46f},1.04,.33,locks);
   for(int j=0;j<6;j++){
    float x=j*1.73;
    path(a,{s*x,-10.f+.25f*j,10.6f-j*.49f},{s*x,-14,13.3f-j*.73f},{s*x,-17,10.f-j*.69f},{s*(x*.69f+sin(t*2+j)),old?-41.f+j*3:-15.5f+.71f*j,old?17.f+3*cosf(t*4+j):6.f},old?2.45f:1.72f,.19,locks);
   }
  }
  if(old||id==5)for(int j=0;j<2;j++)path(b,{-1,-2.f-j*.85f,1},{0,-2.1f-j*.88f,1.09f},{2,-2.f-j*.8f,1},{4,-1.2f-j,-.4f},.13,.05,M(0x894029));
 }
 if(id==8){
  M muz(0xf0bd86),fur=skin(8);
  ball(a,{0,-6.6f,12.4f},{8.2,6.2,5.6},muz,30);
  ball(a,{0,-11.2f,11.f},{6.4,3.6,4.6},muz,24);
  for(float s:{-1.f,1.f})ball(a,{s*8.6f,-3.4f,8.f},{5.2,5.4,4.4},fur,20);
  ball(a,{0,-3.1f,17.2f},{2.7,1.5,1.5},M(0x3a1410),16);
  path(a,{-5.2,-9.4,16.6},{-2.4,-10.6,18.1},{2.4,-10.6,18.1},{5.2,-9.4,16.6},.42,.36,ink);
  ball(a,{0,8.5f,12.6f},{11.5,2.6,3.2},fur,22);
 }else ball(a,{0,-7.36f,12.21f},{3.9,.86,1.14},M(woman?0x9b3036:0x87372b));
 if(id!=8)path(a,{-4.04,-7.37,12.05},{-1.7,-6.61,13.75},{1.7,-6.61,13.75},{4.04,-7.37,12.05},.24,.21,ink);
 if(id==5||id==6||id==9)dot(a,{0,5.7,13.25},.88,gem);
 else if(old){for(int j=0;j<3;j++)rod(a,{-4,6.f+j*1.34f,13.16f-j*.43f},{4,6.f+j*1.34f,13.16f-j*.43f},.35,.35,ivory);}
 else{
  rod(a,{0,5,13.75},{0,9,12.64},.39,.76,id==1?gem:ivory);
  crown(a*tr({0,8.57f,0}),id);
 }
}
void clothwave(Mat a,M m,float len,float width){
 auto fn=[&](float s,float v){
  return V{-s*len, width*(v-.5f)-s*len*.39f+sin(s*7-t*4+v)*s*len*.204f,-9-22*s+5*sinf(s*11+v*5-t*5)+6*v*s};
 };
 mesh(a,m,38,10,[&](float s,float v){return Vert{fn(s,v),(fn(s+.01,v)-fn(s,v)).cross(fn(s,v+.01)-fn(s,v)).unit()};});
 for(float y:{.08f,.89f})pipe(a,gold,6,38,[&](float v){return pair<V,float>{fn(v,y),.69f};});
}
void limb(Mat a,V x,V y,float r,float s,M m){
 rod(a,x,y,r,s,m,17);dot(a,x,r,m);dot(a,y,s,m);
}
void hand(Mat a,V p,int id,bool finger=false){
 M m=skin(id);
 ball(a,p,{4.4,5,3.91},m);
 for(int i=0;i<4;i++){
  V l=p+V{1.f,3-i*1.94f,2.34f};V r=l+V{i==0&&finger?14.f:4.14f,0,-.33f};
  limb(a,l,r,1.32,1.04,m);
 }
 limb(a,p+V{-1,2,3},p+V{2.5,4.4,3},1.53,1.24,m);
}
void arm(Mat a,int id,float side,V elbow,V wrist,bool finger=false){
 V sh={side*23,-2,0};M m=skin(id);
 limb(a,sh,elbow,8.9,5.67,m);
 limb(a,elbow,wrist,6.36,3.9,m);
 if(id<2){
  M co=id?gold:silver;
  for(float q:{.31f,.38f,.47f,.91f})rod(a,mix(sh,elbow,q),mix(sh,elbow,q+.065f),9.5-q*3,9.28-q*3,q==.38f?bronze:co,18);
  rod(a,mix(elbow,wrist,.17),mix(elbow,wrist,.89),7.4,5,co,22);
  for(float q:{.18f,.29f,.47f,.68f,.81f,.9f})rod(a,mix(elbow,wrist,q),mix(elbow,wrist,q+.061),8-q*3,8.24-q*3,q==.47f?cloth(id):lightgold,20);
  ball(a,sh+Y*3,{13,11,13},co,24);
  ring(a,sh+Y*2,13,13,1.39,lightgold);
  disc(a,sh+V{0,4,12},4.9,jewel(id));
 }else rod(a,mix(elbow,wrist,.71),mix(elbow,wrist,.85),5.1,5.2,id==2?gold:bronze);
 hand(a,wrist,id,finger);
}
void torso(Mat a,int id){
 M sk=skin(id),m=cloth(id);
 rod(a,{0,-59,0},{0,-9,0},15.5,19,id<2?m:sk,34);
 ball(a,{0,-10,0},{28,18,14},sk,30);
 rod(a,{0,-6,0},{0,24,0},10.5,6.74,sk,25);
 if(id<2){
  M co=id==1?gold:silver;
  ball(a,{0,-30,4},{22,23,14.85},co,32);
  ring(a,{0,-6,0},26,17.5,1.55,lightgold);
  for(int i=0;i<3;i++)ring(a,{0,5.4f-i*2,0},11+i*3.4,11+i*2,.87,gold);
  for(int i=0;i<4;i++)path(a,{-19.f,-23-i*5.f,6},{-11.f,-27-i*5.f,23},{11,-27-i*5.f,23},{19.f,-23-i*5.f,6},1.35,1.35,bronze);
  for(int i=0;i<5;i++){
   float y=-44+i*6;
   ball(a,{0,y,0},{18.f+i*1.08f,8,17.4f+i*.2f},co,30);
   ring(a,{0,y-3,0},18+i*1.03f,16,.8,bronze);
  }
  for(float s:{-1.f,1.f}){
   ball(a,{s*10,-13,4},{16,14,15.2},co,28);
   for(int j=0;j<4;j++){
    float y=-9-j*3.94;
    path(a,{s*2,y-7,19},{s*15,y-3,20},{s*20,y+2,16},{s*27,y+5,8},1.72,.5,j%2?lightgold:bronze);
   }
  }
  for(int i=0;i<16;i++){
   Mat b=a*tr({0,-18,20})*rz(D*i/16);rod(b,{0,7,0},{0,i%2?11.f:15.f,0},2,.12,lightgold);
  }
  disc(a,{0,-18,20},9,bronze);disc(a,{0,-18,23},6,jewel(id));
  if(id==1){halo(a.pt({0,-18,24}),19,{.38,.15,.012});point(a.pt({0,-18,30}),35,{1,.42,.061});}
  for(float h:{-48.f,-56.f})ring(a,{0,h,0},19,18.4,2.52,gold);
  disc(a,{0,-52,18},7,jewel(id));
 }else{
  for(int i=-2;i<3;i++)path(a,{21.f+2*i,6,0},{26.f+2*i,-11,27},{-18.f+i,-19,20},{-18,-49.f+3*i,12},4.4,4.24,m);
 }
 if(id==9){M sr=cloth(9);ball(a,{0,-26,2},{25,24,15.5},sr,30);ball(a,{0,-8,1},{22,10,13},sr,26);
  for(int i=-2;i<3;i++)path(a,{-20.f+2*i,8,2},{-24.f+2*i,-12,20},{14.f+i,-30,18},{22,-60.f+3*i,10},3.6,3.4,M(0xc8352a,.15f));}
 if(id!=5)for(int i=0;i<28;i++){
  float v=(i+.5)/28;
  dot(a,{(v-.5f)*37,3-12*sinf(P*v),5+14*sinf(P*v)},1.23,id>2&&id!=9?M(0x472111):lightgold);
 }
}
void legs(Mat a,int id,float bend=0,bool seated=false,float run=0){
 M m=cloth(id);
 ball(a,{0,-61,0},{22,17,17},m);
 for(float d:{-1.f,1.f}){
  V hip{d*11,-61,0}, knee{d*(24.f+8*bend),-105+39*bend,10+32*bend+d*run*23},ankle{d*(34.f-22*bend),-154+76*bend,-7+d*run*34};
  if(seated)ankle={-d*16,-74,34};
  limb(a,hip,knee,13.45,10,m);
  limb(a,knee,ankle,9.45,6,id<2?bronze:m);
  if(id<2){
   disc(a,knee+Z*9,9,gold);disc(a,knee+Z*12,5,jewel(id));
   for(float v:{.16f,.69f,.79f})rod(a,mix(knee,ankle,v),mix(knee,ankle,v+.09),10.4-v*3,10.65-v*3,gold,18);
  }
  dot(a,ankle-Y*3,7.42,id<2?bronze:skin(id));ball(a,ankle+V{d*3,-4,6},{8.4,5.55,14},id<2?M(0x592419):skin(id));
 }
 if(!seated){
  for(int j=-3;j<=3;j++){
   float q=j*.38;
   path(a,{18*sinf(q),-54,18*cosf(q)},{24*sinf(q),-70,23*cosf(q)},{29*sinf(q),-86,30*cosf(q)},{32*sinf(q),-95-4*cosf(q*3),39*cosf(q)},1.43,.38,id<2?gold:m);
  }
  mesh(a,m,54,15,[&](float q,float f){float ang=(q-.5)*D;float len=id>=3?81:47;float r=19+f*13+f*1.94*sin(q*D*14+t*3);
   V n{sin(ang),.23,cos(ang)};
   return Vert{{n.x*r,-54-f*(len+6*cos(3*ang)),n.z*(r+9*f)},(n+X*(.25*sin(ang*14+t*3))).unit()};});
 }
}
void person(Mat a,int id,float headturn,float nod,V left,V right,float bend=0,bool seated=false,float closed=0,float furious=0,float power=0,bool finger=false,float run=0){
 legs(a,id,bend,seated,run);
 if(id<3)clothwave(a*tr({-14,0,-8}),cloth(id),92,27);
 torso(a,id);
 arm(a,id,-1,{-37,-32+left.y*.34f,11},left);
 arm(a,id,1,{44,-23+right.y*.53f,8},right,finger);
 face(a*tr({0,25.f+sin(t*2)*.5f,1})*ry(headturn)*rx(nod),id,closed,furious,power);
}
void bow(Mat a,int id,float d){
 for(float s:{-1.f,1.f}){
  V tip{-19-16*d,91*s,0};
  path(a,{0,0,0},{11,58*s,0},{tip.x-8,68*s,0},tip,3.1,1.46,gold,25,16);
  path(a,{.1,0,2.5},{12,58*s,2.7},{tip.x-8,68*s,1.8},tip,.96,.46,cloth(id),25);
  path(a,tip,tip+V{7,7*s,0},tip+V{10,-9*s,0},tip+V{14,-13*s,0},2.2,.1,lightgold);
  disc(a,{1,14*s,2},4,jewel(id));
  rod(a,tip,{-22-56*d,0,0},.31,.31,ivory);
 }
}
void shaft(Mat a,int id,float energy=0){
 V c=id?V{1,.36,.034}:V{.066,.57,1};
 rod(a,{-105,0,0},{-6,0,0},.78,.74,gold);
 rod(a,{-12,0,0},{},3.36,0,lightgold);
 for(int j=0;j<4;j++)ball(a*rx(j*P/2),{-96,1.68,0},{9,2,.47},cloth(id));
 if(energy>.001){
  V p=a.pt({-5,0,0});point(p,64,c*energy*1.43);
  halo(p,53,c*(energy*.54));halo(p,26,c*energy);halo(p,10,white*energy);halo(p,84,c*energy,.035);
  for(int j=0;j<6;j++){
   float ang=t*10+j*D/6;
   Mat b=a*rx(ang);
   path(b,{-4,0,0},{-27,18*energy,2},{-34,-14*energy,3},{-55.f-24*sin(ang),14*energy,1},.72*energy,.03,id?M(0xff8414,.1,1.9):M(0x24c3ff,.1,1.5));
  }
 }
}
void archer(Mat a,int id,float d,float release,float power){
 float dt=max(0.f,release),v=sm(0,.128f,dt),lift=1-d;
 legs(a,id);clothwave(a*tr({-13,0,-10}),cloth(id),108,27);torso(a,id);
 Mat q=a*tr({20,0,11})*rz(-.71*lift+.081+.083*v)*tr({-20,0,-11});
 V w=q.pt({78,6,17}),w2=q.pt({56-56*d-9*v,9-7*v,17});
 V b=a.o;
 auto local=[&](V p){V g=p-b;return V{g.dot(a.x),g.dot(a.y),g.dot(a.z)}/a.x.dot(a.x);};
 arm(a,id,1,local(q.pt({52,0,5})),local(w));
 face(a*tr({0,25,0})*ry(1.21)*rx(-.04+.16*lift),id,0,1,power*.5);
 arm(a,id,-1,{-24-29*d-3*v,-24+34*d,18},local(w2));
 Mat z=q*tr({78,10,17});bow(z,id,d*(1-v));
 if(release<.4)shaft(z*tr({83-56*d+dt*690,0,0}),id,power);
}
void terrain(float y=0,bool woods=false){
 M land(woods?0x574631:0x542524);
 for(int j=0;j<62;j++){
  float z=-1740+j*46;
  mesh({},land,42,1,[&](float a,float b){
   float x=(a-.5)*2900,w=z+b*46;
   return Vert{{x,y+sin(x*.053)*cos(w*.06)*2,w},{.12f*cosf(x*.23),1,.13f*sinf(w*.06)}};
  });
 }
 for(int i=0;i<159;i++){
  float x=(rnd(i+17)-.5)*1444,z=-643+900*rnd(i+41);
  ball({}, {x,y,z},{1+rnd(i+13)*9,1+rnd(i)*3,3},M(0x623427),7);
 }
 if(woods){
  for(int j=0;j<39;j++){
   float x=(rnd(j+74)-.5f)*1150,z=-129-610*rnd(j+2);
   V p{x,y,z};M wood(0x392524);
   rod({},p,p+V{51,625,10},13+14*rnd(j),7,wood);
   for(float s:{-1.f,1.f}){
    path({},p+V{20,186,0},p+V{s*76,277,-12},p+V{s*129,330,12},p+V{s*171,410,-25},10,1,wood,8);
    ball({},p+V{s*54,357+81*rnd(j+17),0},{125,59,73},M(0x2c402c),9);
   }
  }
 }else{
  for(int i=0;i<40;i++){
   float x=(rnd(i+84)-.5)*1900,z=-327-rnd(i+301)*801,h=184*rnd(i+7)+63;
   rod({},{x,y,z},{x,y+h,z},1.9,1.42,M(0x241622));clothwave(tr({x,y+h-23,z}),i%3?M(0x731422):M(0x252741),69,31);
  }
 }
}
void opening(){
 for(int id:{0,1}){
  float s=id?-1:1;
  begin=id?W/2:0;end=id?W:W/2;
  float r=sm(.33+id*.49,4.89f,u);float h=126-u*5.7;
  V aim={s*(15.8f+4.5f*r),30,4};
  camera(aim+V{9*s*(1-r),0,128},aim,h);
  background(id,360,438,266);
  Mat a=ry(.58*s);
  torso(a,id);face(a*tr({0,25,0})*ry(s*(r*.85-.48))*rx(.27-.32*r),id,.94*(1-sm(.6+id*.34,2,u)),.9,.45*sm(3.1,5.67,u));
  shade();lights.clear();
 }
 begin=0;end=W;particles(164);
 glow(360,615,695,{.75,.37,.12},.012);
 for(int j=0;j<67;j++){float v=fmodf(rnd(j)+.62*u,1);glow(360+v*99*sin(37*j),720-778*v,4,V{1,.55,.16}*(1-v),1.81);}
 flash=V{1,.63,.37}*(.68*sm(5.69,6,u));
}
void dawn(){
 float v=sm(0,6,u);
 V target={-3+11*v,-42+63*v,0};
 float r=-.46+1.43*v;
 camera(target+V{225*sinf(r),-34+34*v,225*cosf(r)},target,308-215*v);
 background(1,313,742-371*ease(0,6,u),245,1);
 terrain(-163);ball({},{0,-163,2},{74,3,41},M(0x30141b));
 Mat a=ry(.13);
 person(a,1,.2+.22*v,.08-.24*v,{-33,-65,17},{57,-27,27},0,false,0,.34,.07);
 bow(a*tr({57,-27,27})*rz(-.143),1,0);
 shade();particles();flash=white*(.78*sm(5.68,6,u));
}
#include "memory.h"
#include "battle.h"
#include "lanka.h"
#include "myth.h"

