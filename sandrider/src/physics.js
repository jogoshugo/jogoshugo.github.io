// The physics engine Rapier (Apache-2.0, dimforge) in a file of its own: the game starts without it and uses it as soon as it has arrived.
import R from '@dimforge/rapier3d-compat';
R.init().then(()=>{window.SandPhysics=R;dispatchEvent(new Event('sandphysics'))}).catch(e=>console.warn('no physics:',e));
