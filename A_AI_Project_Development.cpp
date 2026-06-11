#include<iostream>
using namespace std;

void solve(){
    long long n,x,y,z;
    cin>>n>>x>>y>>z;
    long long c1=(n+x+y-1)/(x+y);
    long long c2;
    if(x*z>=n) c2=(n+x-1)/x;
    else{
        long long rem=n-x*z;
        c2=z+(rem+x+10*y-1)/(x+10*y);
    }
    cout<<min(c1,c2)<<"\n";
    return;
}

signed main(){
    int t;
    cin>>t;
    while(t--) solve();
    return 0;
}