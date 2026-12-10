#!/usr/bin/env python3
from pathlib import Path
import subprocess, tempfile, zipfile, sys
root=Path(__file__).resolve().parent
output=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else root/'fasttransfer-1.0.0-forge-1.16.5.jar'
with tempfile.TemporaryDirectory() as tmp:
    tmp=Path(tmp); stub=tmp/'stubs'; classes=tmp/'classes'; stub.mkdir(); classes.mkdir()
    subprocess.run(['javac','--release','8','-d',str(stub),*map(str,sorted((root/'stubs').rglob('*.java')))],check=True)
    subprocess.run(['javac','--release','8','-cp',str(stub),'-d',str(classes),*map(str,sorted((root/'src/main/java').rglob('*.java')))],check=True)
    with zipfile.ZipFile(output,'w',compression=zipfile.ZIP_DEFLATED) as z:
        def add(name,data):
            info=zipfile.ZipInfo(name,(2020,1,1,0,0,0)); info.compress_type=zipfile.ZIP_DEFLATED; z.writestr(info,data)
        add('META-INF/MANIFEST.MF',b'Manifest-Version: 1.0\r\nImplementation-Title: Fast Transfer\r\nImplementation-Version: 1.0.0\r\n\r\n')
        for base in (classes,root/'src/main/resources'):
            for p in sorted(base.rglob('*')):
                if p.is_file(): add(p.relative_to(base).as_posix(),p.read_bytes())
        add('LICENSE', (root/'LICENSE').read_bytes())
print(output)
