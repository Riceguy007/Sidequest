#include<iostream>
#include<vector>
using namespace std;
void solve(){
    long long n; cin >> n;
    vector<long long> pal = {
        0,1,2,3,4,5,6,7,8,9,22,11
    };
    long long a = pal[n%12];
    if(a > n){
        cout << -1 << "\n";
        return;
    }
    cout << a << " " << n-a << "\n";
}
signed main(){
    long long t; cin >> t;
    while(t--) solve();
    return 0;
}