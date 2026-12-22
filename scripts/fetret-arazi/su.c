// Öncelikli taşkın (Barnes) + D8 akış birikimi. gcc -O3 -shared -fPIC -o su.so su.c -lm
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct {float z; int i; unsigned s;} N;
static N*h; static int hn; static unsigned sq;
static inline int kucuk(N a,N b){return a.z<b.z||(a.z==b.z&&a.s<b.s);}
static void it(float z,int i){int k=hn++;N n={z,i,sq++};while(k){int p=(k-1)>>1;if(!kucuk(n,h[p]))break;h[k]=h[p];k=p;}h[k]=n;}
static N cek(void){N r=h[0],n=h[--hn];int k=0;for(;;){int c=2*k+1;if(c>=hn)break;if(c+1<hn&&kucuk(h[c+1],h[c]))c++;if(!kucuk(h[c],n))break;h[k]=h[c];k=c;}h[k]=n;return r;}
static const int DX[8]={1,-1,0,0,1,1,-1,-1},DY[8]={0,0,1,-1,1,-1,1,-1};
// cikis: 1 = su çıkışı (deniz, göl, kenar). ag: hücre başına yağış ağırlığı. yon: akış yönü (çıkışta -1). bir: birikim
void akis(const float*z,const unsigned char*cikis,const float*ag,int W,int H,int*yon,float*bir,float*dolu){
  int n=W*H; h=malloc(sizeof(N)*(size_t)(n+8)); hn=0; sq=0;
  unsigned char*k=calloc(n,1); int*sira=malloc(sizeof(int)*(size_t)n); int m=0;
  for(int i=0;i<n;i++){yon[i]=-1;bir[i]=ag[i];dolu[i]=z[i];int x=i%W,y=i/W;if(cikis[i]||x==0||y==0||x==W-1||y==H-1){k[i]=1;it(z[i],i);}}
  while(hn){N a=cek();int i=a.i,x=i%W,y=i/W;sira[m++]=i;
    for(int d=0;d<8;d++){int X=x+DX[d],Y=y+DY[d];if(X<0||Y<0||X>=W||Y>=H)continue;int j=Y*W+X;if(k[j])continue;k[j]=1;yon[j]=i;
      float zz=z[j];if(zz<=dolu[i])zz=dolu[i]+1e-3f;dolu[j]=zz;it(zz,j);}}
  // ikinci tur: dolu yüzeyde en dik iniş (doğal yataklar)
  for(int q=0;q<m;q++){int i=sira[q];if(yon[i]<0)continue;int x=i%W,y=i/W;float en=0;int b=-1;
    for(int d=0;d<8;d++){int X=x+DX[d],Y=y+DY[d];if(X<0||Y<0||X>=W||Y>=H)continue;int j=Y*W+X;float e=(dolu[i]-dolu[j])/(d<4?1.f:1.41421356f);if(e>en){en=e;b=j;}}
    if(b>=0)yon[i]=b;}
  // birikim: yüksekten alçağa
  // dolu değere göre sıra zaten artan (sira); tersinden topla
  for(int q=m-1;q>=0;q--){int i=sira[q];if(yon[i]>=0)bir[yon[i]]+=bir[i];}
  free(h);free(k);free(sira);
}
// Çok kaynaklı en ucuz yol: etiketler yayılır. etiket: >0 kaynak, 0 boş; gec: 0 geçilmez.
void yayil(const float*mal,const unsigned char*gec,int*etiket,float*uz,int W,int H){
  int n=W*H; int cap=n/2+1024; h=malloc(sizeof(N)*(size_t)(8L*n/2+1024)); hn=0; sq=0; (void)cap;
  for(int i=0;i<n;i++){uz[i]=etiket[i]?0:1e30f; if(etiket[i])it(0,i);}
  while(hn){N a=cek();int i=a.i;if(a.z>uz[i])continue;int x=i%W,y=i/W;
    for(int d=0;d<8;d++){int X=x+DX[d],Y=y+DY[d];if(X<0||Y<0||X>=W||Y>=H)continue;int j=Y*W+X;if(!gec[j])continue;
      float c=uz[i]+(mal[i]+mal[j])*0.5f*(d<4?1.f:1.41421356f);if(c<uz[j]){uz[j]=c;etiket[j]=etiket[i];it(c,j);}}}
  free(h);
}
