"""Create the throwaway demo user in the scratch HA and store its token. Usage: onboard.py <tokens.json>"""
import sys
import json,urllib.request,urllib.parse
B="http://127.0.0.1:18124"
def rq(p,d=None,t=None,form=False):
    h={"Content-Type":"application/x-www-form-urlencoded" if form else "application/json"}
    if t:h["Authorization"]="Bearer "+t
    b=None if d is None else (urllib.parse.urlencode(d).encode() if form else json.dumps(d).encode())
    r=urllib.request.urlopen(urllib.request.Request(B+p,b,h));x=r.read();return json.loads(x) if x else None
c=rq("/api/onboarding/users",{"client_id":B+"/","name":"Demo","username":"demo","password":"demodemo","language":"en"})["auth_code"]
t=rq("/auth/token",{"grant_type":"authorization_code","code":c,"client_id":B+"/"},form=True)
for s in ("core_config","analytics"):
    rq("/api/onboarding/"+s,{},t["access_token"])
rq("/api/onboarding/integration",{"client_id":B+"/","redirect_uri":B+"/"},t["access_token"])
json.dump(t,open(sys.argv[1],"w"))
