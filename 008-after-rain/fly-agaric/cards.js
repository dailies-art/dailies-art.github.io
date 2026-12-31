'use strict';
// what each gold dot tells. `from` is the age, 0 (egg) to 1 (old); the last one that has begun is shown. Sources: the About panel
const CARDS=[
{id:'cap',at:[
 {from:.12,name:'The red cap',text:'It starts small and round. Then it opens like an umbrella over the spores, the fine dust that new fungi grow from.',size:'Grows 4 to 8 in wide (10 to 20 cm)'},
 {from:.55,name:'The red cap',text:'It works like an umbrella. Spores can’t take off in the rain, so the cap keeps the gills underneath dry.',size:'4 to 8 in wide (10 to 20 cm)'},
 {from:.90,name:'The cap is fading',text:'It began round and ends up flat. With age, the red often turns paler, even orange. Look for fine lines around the edge.',size:'Its flesh is about 0.4 in thick (1 cm)'}]},
{id:'spots',at:[
 {from:0,name:'The coat',text:'A young mushroom is packed inside. When it grows, the coat can’t keep up. Slide on and see where the scraps end up.'},
 {from:.10,name:'The white spots',text:'These scraps of the coat don’t grow. The red skin between them does, so they move apart, like raisins in rising dough.'},
 {from:.90,name:'The last spots',text:'They only sit on top of the skin, so rain can wash them off. Some fly agarics end up plain red.'}]},
{id:'ring',at:[
 {from:.27,name:'The veil',text:'This thin skin closes off the gills while they’re young. It keeps tiny animals out.'},
 {from:.41,name:'The veil tears',text:'Its job is done, and the spores will need a way out. The veil comes loose from the cap and stays on the stem.'},
 {from:.55,name:'The ring',text:'This is the veil that covered the gills. Now it hangs down, out of the way of the falling spores.'}]},
{id:'gills',at:[{from:.46,name:'The gills',text:'Spores grow on these thin blades. Gills can give a mushroom up to 20 times the room a flat underside would.',size:'0.4 to 0.6 in deep (10 to 16 mm)'}]},
{id:'spores',at:[{from:.66,name:'The spores',text:'A few of these grow into a new fungus. A tiny drop of water flings each one off its gill, less far than a dime is thick. Then the air takes it.',size:'0.0004 in long (0.01 mm), drawn bigger'}]},
{id:'stem',at:[{from:.24,name:'The stem',text:'It lifts the cap into moving air, so the spores can drift away. Many mushrooms grow fast by pumping water into cells they already have.',size:'3 to 6 in tall (7.5 to 15 cm)'}]},
{id:'foot',at:[{from:.24,name:'The foot',text:'See the rough bands? They’re scraps of the same coat as the white spots. The cap took some up, and the foot kept the rest.',size:'1 to 1.6 in wide (2.5 to 4 cm)'}]},
{id:'threads',at:[
 {from:0,name:'The threads below',text:'The fungus itself lives down here, as threads. They bring a birch or a pine water and minerals, and the tree gives them sugar.'},
 {from:.90,name:'The threads live on',text:'The mushroom soon rots. The fungus doesn’t. Its threads live on down here all year.',size:'The mushroom lasts 1 to 3 weeks'}]},
];
