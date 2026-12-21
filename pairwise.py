"""Add pairwise sentence preferences using the same training features."""
import json,sys
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler

with open(sys.argv[1]) as f:
    header,model,footer=f.read().splitlines()
weights=json.loads(model.split('=',1)[1])
for name,groups in json.load(sys.stdin).items():
    X=np.array([row for g in groups for row in g['x']])
    scale=StandardScaler().fit(X).scale_
    diffs=[]
    for g in groups:
        x=np.array(g['x'])
        y=np.array(g['y'])
        for pos in x[y==1]:
            diffs.extend(pos-x[y==0])
    D=np.array(diffs)/scale
    fit=LogisticRegression(C=.03,max_iter=1000,fit_intercept=False)
    fit.fit(np.vstack([D,-D]),np.repeat([1,0],len(D)))
    weights[name]['pair']=(fit.coef_[0]/scale).round(8).tolist()
print(header)
print('const rankingWeights='+json.dumps(weights,separators=(',',':')))
print(footer)
