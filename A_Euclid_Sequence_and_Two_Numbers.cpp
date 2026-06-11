#include<iostream>
#include<algorithm>
#include<vector>
using namespace std;
void solve(){
    int n;cin>>n;
    vector<int> v(n);
    for(int i=0;i<n;++i) cin>>v[i];
    sort(v.rbegin(),v.rend());
    for(int i=2;i<n;++i){
        if(v[i-2]%v[i-1]!=v[i]){
            cout<<-1<<"\n";
            return;
        }
    }
    cout<<v[0]<<" "<<v[1]<<"\n";
    return;
}
signed main(){
    int t;cin>>t;
    while(t--) solve();
    return 0;
}