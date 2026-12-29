# Gera o index.html a partir do index.src.html, com o logo em SVG embutido.
import json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
L=json.load(open('ferramentas/logo.json'));P=[f'<path d="{d}"/>' for d in L['wheel']]
s=open('index.src.html').read()
# blades: escolhe na ordem horária, começando no alto à direita
G=[[1,7,9],[10,11,12],[8,6,4],[0,2,3]]
s=s.replace('{{WHEEL}}',''.join(P)).replace('{{BLADE}}','').replace('{{NAME}}',L['name']).replace('{{TAG}}',L['tag']).replace('{{GROUPS}}',''.join('<g>'+''.join(P[i] for i in g)+'</g>' for g in G)+P[5])
s=s.replace('<symbol id="pa" viewBox="1672 860 135 135"></symbol>\n','')
open('index.html','w').write(s);print(len(s))
