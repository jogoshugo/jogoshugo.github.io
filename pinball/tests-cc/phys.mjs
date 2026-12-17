// Headless physics harness for Centre Court: node pinball/tests-cc/<test>.mjs
import * as THREE from 'three';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const D=path.dirname(fileURLToPath(import.meta.url));
const code=fs.readFileSync(D+'/../src/10_util.js','utf8')+fs.readFileSync(D+'/../src-cc/30_physics.js','utf8')+`;return {W,L,newBall,physAdvance,plunger,plungerRelease,serveBall,RAMP,UPF,NET_Y,BALL_R,CX,LANE_X};`;
export const P=new Function('THREE',code)(THREE);
