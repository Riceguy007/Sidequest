#include<iostream>
#include<vector>
#include<algorithm>
using namespace std;
#define int long long
void solve(){
    int n;
    cin>>n;
    vector<long long> h(n);
    int mi=0;
    for(int i=0;i<n;++i){
        cin>>h[i];
        if(h[i]>h[mi]) mi=i;
    }

    if(n==1){ cout<<0<<"\n"; return; }

    vector<long long> a(n-1);
    vector<int> u(n);
    for(int j=0;j<n;++j) u[j]=(mi+1+j)%n;
    for(int j=0;j<n-1;++j) a[j]=h[(mi+1+j)%n];

    vector<long long> l(n,0),r(n,0);

    vector<pair<long long,int>> stk;
    long long cur=0;
    for(int i=0;i<n-1;++i){
        int cnt=1;
        while(!stk.empty()&&stk.back().first<=a[i]){
            cnt+=stk.back().second;
            cur-=stk.back().first*stk.back().second;
            stk.pop_back();
        }
        stk.push_back({a[i],cnt});
        cur+=a[i]*cnt;
        l[i+1]=cur;
    }

    stk.clear(); cur=0;
    for(int i=n-2;i>=0;--i){
        int cnt=1;
        while(!stk.empty()&&stk.back().first<=a[i]){
            cnt+=stk.back().second;
            cur-=stk.back().first*stk.back().second;
            stk.pop_back();
        }
        stk.push_back({a[i],cnt});
        cur+=a[i]*cnt;
        r[i]=cur;
    }

    vector<long long> ans(n);
    for(int i=0;i<n;++i) ans[u[i]]=l[i]+r[i];
    for(int i=0;i<n;++i) cout<<ans[i]<<" \n"[i==n-1];
}

signed main(){
    int t;
    cin>>t;
    while(t--) solve();
    return 0;
}