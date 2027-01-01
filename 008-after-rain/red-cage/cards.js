'use strict';
// what each gold dot tells. `from` and `to` are the age, 0 (egg) to 1 (flat); the last one that has begun is shown. inside: only while you look inside. Sources: the About panel
const CARDS=[
{id:'egg',at:[
 {from:0,name:'The egg',text:'It grows for two to four weeks, partly in the ground. Before it opens, lines show on its skin. They follow the bars of the cage folded up inside.',size:'Usually 1.2 to 2 in across (3 to 5 cm)'},
 {from:.115,name:'The skin tears',text:'The cage inside swells with water and pushes until the skin rips at the top.'},
 {from:.36,name:'The torn egg',text:'This is what’s left of the skin. It stays behind as a cup, and the cage isn’t attached to it.'}]},
{id:'bars',at:[
 {from:0,to:.165,inside:true,name:'The folded cage',text:'The whole cage is already in here, crumpled up tight. Slide on and watch it unfold.'},
 {from:.165,to:.42,name:'The folds',text:'The bars were packed in folds. As they fill with water, the folds smooth out and the cage grows much bigger than its egg.'},
 {from:.42,name:'The bars',text:'They look solid, but they’re hollow, and soft like a sponge. They’re thickest at the top of the cage and get thinner toward the ground.',size:'Up to 0.4 in thick (1 cm)'},
 {from:.66,name:'The bars give way',text:'After about a day, the soft bars can’t hold the cage up anymore. Two or three days later, there’s nothing left to see.'}]},
{id:'windows',at:[
 {from:.21,name:'The openings',text:'They start small and get bigger as the cage grows. The slime is on the inside, so flies go in through here to get to it.'}]},
{id:'red',at:[
 {from:.21,name:'The red',text:'It’s mostly lycopene, the same color that makes a tomato red. Some flies, like blowflies, can’t see red the way we do. It’s the smell that brings flies here.'},
 {from:.80,name:'The red fades',text:'It goes from orange-red to pink as the cage gets old.'}]},
{id:'slime',at:[
 {from:.21,to:.84,name:'The slime',text:'It lines the inside of the bars, and it smells like rotting meat. Flies that look for dead animals come to it.'},
 {from:.57,to:.84,name:'The last of the slime',text:'Flies have carried most of it away, and the spores went with it.'}]},
{id:'spores',at:[
 {from:.36,to:.84,name:'The spores',text:'New fungi grow from these, and they’re mixed into the slime. Most mushrooms leave theirs to the wind. This one has flies carry them away.',size:'About 5,000 in a row make an inch'}]},
{id:'jelly',at:[
 {from:0,to:.115,inside:true,name:'The jelly',text:'There’s a layer of clear jelly under the skin. It keeps the young cage from drying out.',size:'Up to 1/8 in thick (3 mm)'},
 {from:.21,name:'The jelly',text:'The wet side of the skin is what’s left of a clear jelly. It kept the young cage from drying out.',size:'Up to 1/8 in thick (3 mm)'}]},
{id:'threads',at:[
 {from:0,name:'The threads below',text:'The fungus itself lives down here, as threads and white cords. It feeds on dead wood and dead plants. The red cages come up in gardens and on wood chips. They’re common around the Mediterranean.'},
 {from:.80,name:'The threads live on',text:'The cage will soon be gone, but the fungus won’t. Its threads live on in the ground.'}]},
];
// tap a fly. It has no dot and doesn't count
const FLIES={id:'flies',at:[{from:0,name:'The flies',text:'They come for the slime and eat it. When they leave, they carry the spores with them.',size:'About 0.1 in long (2 to 3 mm)'}]};
