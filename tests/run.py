from pathlib import Path
import subprocess, tempfile
r=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as d:
    d=Path(d); c=d/'classes';c.mkdir()
    subprocess.run(['javac','--release','8','-d',str(c),*map(str,(r/'stubs').rglob('*.java')),*map(str,(r/'src/main/java').rglob('*.java')),str(r/'tests/LogicTest.java')],check=True)
    for mode in ('fast','vanilla'):
        w=d/mode;w.mkdir()
        subprocess.run(['java','-cp',str(c),'dev.fasttransfer.LogicTest',*(['vanilla'] if mode=='vanilla' else [])],cwd=w,check=True)
