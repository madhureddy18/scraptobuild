#include "render.h"
int main(int argc,char**argv){
 for(int i=0;i<3;i++){auto f=fopen(("sky"+to_string(i)+".dat").c_str(),"rb");fread(skies[i],1,sizeof(skies[i]),f);fclose(f);}
 int w=atoi(argv[1]),start=atoi(argv[2]),len=atoi(argv[3]),step=argc>4?atoi(argv[4]):1;
 #pragma omp parallel for ordered schedule(dynamic,1)
 for(int i=0;i<len;i++){
  Scene a(start+step*i,w);
  a.movie();
  vector<unsigned char> rgb(a.W*a.H*3);a.finish(rgb.data());
  #pragma omp ordered
  {fwrite(rgb.data(),1,rgb.size(),stdout);if((i+1)%48==0)cerr<<i+1<<" frames\n";}
 }
}
