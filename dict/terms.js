const GROUPS = ['Anatomy', 'Body types', 'Making shapes', 'Combine and copy', 'Features', 'Mesh and printing'];
const T = (id, name, group, aka, def, note) => ({ id, name, group, aka, def, note });
const TERMS = [
  T('vertex', 'Vertex', 'Anatomy', 'point, node', 'A single point in 3D space, stored as x, y and z coordinates. The corners of a model are vertices.', 'The plural is "vertices". Moving a vertex moves every edge and face attached to it.'),
  T('edge', 'Edge', 'Anatomy', 'line, segment', 'The line where two faces meet, running between two vertices.', 'Fillets and chamfers are applied to edges.'),
  T('face', 'Face', 'Anatomy', 'surface patch', 'A bounded patch of surface surrounded by edges. In CAD a face can be curved; in a mesh it is a flat polygon.', 'A cube has 6 faces.'),
  T('triangle', 'Triangle', 'Anatomy', 'tri, polygon', 'A face with exactly three vertices. Three points are always flat, which makes triangles the simplest building block of a mesh.', 'STL files describe a model with triangles only.'),
  T('mesh', 'Mesh', 'Anatomy', 'polygon mesh, tessellation', 'A shape approximated by many vertices, edges and flat faces. STL, OBJ and 3MF files carry meshes.', 'A mesh has no feature history, so you edit points instead of a radius or a distance.'),
  T('normal', 'Normal', 'Anatomy', 'face normal', 'A direction pointing straight out of a face, at a right angle to it. It tells software which side of the face is outside.', 'Flipped normals make a surface look inside-out and can confuse slicers.'),

  T('sheet', 'Sheet', 'Body types', 'surface body, sheet body', 'A body that has area but no thickness and no volume. Siemens NX calls it a "sheet body"; many other programs say "surface".', 'Not the same as sheet metal, which is a thin solid. A sheet needs to be thickened or closed into a solid before it can be printed.'),
  T('solid', 'Solid', 'Body types', 'solid body, closed volume', 'A closed body that encloses a volume, so there is a clear inside and outside. In Rhino, a solid is a surface or polysurface with no gaps.', 'Printing needs a solid or a watertight mesh.'),
  T('slab', 'Slab', 'Body types', 'plate (informal)', 'An informal word for a flat solid whose thickness is small next to its length and width.', 'There is no strict CAD definition. In Rhino, Slab is also a command that offsets a curve and extrudes it into a solid.'),
  T('shell', 'Shell', 'Body types', 'hollow, thin wall', 'A solid hollowed out so only a wall of a set thickness remains. The CAD command is often called Shell as well.', 'Some slicers use "shell" or "perimeter" for the outer wall lines printed around each layer.'),
  T('primitive', 'Primitive', 'Body types', 'basic shape', 'A ready-made starting shape such as a box, cylinder, cone, sphere or torus.', 'Many models start as a primitive that is then cut, joined or rounded.'),

  T('sketch', 'Sketch / profile', 'Making shapes', 'profile, section, outline', 'A flat 2D outline drawn on a plane. A closed outline can be turned into a solid by extruding, revolving, sweeping or lofting.', 'A sketch plane can be a face of the model or a datum plane.'),
  T('extrude', 'Extrude', 'Making shapes', 'pad, push/pull', 'Pushes a closed profile along a straight direction to give it height.', 'A cut-extrude removes material instead of adding it.'),
  T('revolve', 'Revolve', 'Making shapes', 'lathe, spin', 'Spins a profile around an axis to make a round shape such as a vase, a wheel or a bottle.', 'The profile should stay on one side of the axis.'),
  T('sweep', 'Sweep', 'Making shapes', 'pipe', 'Moves a profile along a path. The path can be straight or curved.', 'Good for pipes, handles and rails.'),
  T('loft', 'Loft', 'Making shapes', 'blend', 'Builds a smooth shape between two or more different profiles.', 'The profiles may differ in shape, such as a square at the bottom and a circle at the top.'),
  T('axes', 'Origin and axes', 'Making shapes', 'coordinate system, XYZ', 'The origin is the point (0, 0, 0). The X, Y and Z axes run through it and give every point its position.', 'Programs differ on whether Y or Z points up, so check this when moving models between them. Red, green and blue for X, Y and Z is a common color convention.'),

  T('union', 'Union', 'Combine and copy', 'join, combine, add, merge', 'A Boolean operation that merges two bodies into one, keeping all the material of both.', 'Where the bodies overlap, the result is a single solid.'),
  T('subtract', 'Subtract', 'Combine and copy', 'cut, difference, remove', 'A Boolean operation that removes the volume of one body (the tool) from another.', 'Order matters: A minus B is not the same as B minus A.'),
  T('intersect', 'Intersect', 'Combine and copy', 'common, overlap', 'A Boolean operation that keeps only the volume that two bodies share.', 'Useful for trimming one shape to the outline of another.'),
  T('mirror', 'Mirror', 'Combine and copy', 'reflect, symmetry', 'Makes a flipped copy of a feature or body across a plane.', 'In parametric CAD, the mirrored copy updates when you change the original.'),
  T('linpattern', 'Linear pattern', 'Combine and copy', 'array, rectangular pattern', 'Repeats a feature at equal spacing along a direction.', 'Set the spacing and the number of copies.'),
  T('circpattern', 'Circular pattern', 'Combine and copy', 'polar array, radial pattern', 'Repeats a feature at equal angles around a center axis.', 'A ring of bolt holes in a flange is a typical use.'),

  T('fillet', 'Fillet / round', 'Features', 'round, blend, radius', 'Replaces a sharp edge with a smooth curved surface of a set radius.', 'Some programs use "round" for outside (convex) edges and "fillet" for inside (concave) corners. Others, such as SolidWorks and Fusion, call both a fillet.'),
  T('chamfer', 'Chamfer', 'Features', 'bevel', 'Replaces a sharp edge with a flat, angled face, usually at 45 degrees.', 'A chamfer on the bottom edge of a print is a common way to hide first-layer squish.'),
  T('hole', 'Hole', 'Features', 'bore', 'A round cut that goes through a body or stops at a set depth.', 'A hole that stops before the far side is called a blind hole.'),
  T('counterbore', 'Counterbore', 'Features', 'cbore', 'A hole with a wider, flat-bottomed recess at the top, so a screw head sits below the surface.', 'Drawn here as a cross-section, which is how drawings usually show it.'),
  T('countersink', 'Countersink', 'Features', 'csk', 'A hole with a cone-shaped widening at the top, so a flat-head screw sits flush with the surface.', 'The cone angle matches the screw head.'),
  T('pocket', 'Pocket', 'Features', 'recess, cavity, cut', 'A shaped dent cut down from a face, with walls and a flat floor. It does not go all the way through.', 'In machining and CAD, a pocket is a cut-extrude that stops at a depth.'),
  T('slot', 'Slot', 'Features', 'elongated hole', 'A long hole with rounded ends, used for adjustable fastening or for parts that slide.', 'Defined by its length, width and the center-to-center distance of its ends.'),
  T('boss', 'Boss', 'Features', 'standoff', 'A raised, usually round feature that rises above a surface, often to hold a screw or locate another part.', 'In SolidWorks, "Boss" also names any added extrusion, which is a wider use of the word.'),
  T('rib', 'Rib', 'Features', 'web, gusset', 'A thin wall added to stiffen a part without adding much material. A triangular rib in a corner is often called a gusset.', 'Ribs let walls stay thin, which saves print time and material.'),
  T('draft', 'Draft angle', 'Features', 'taper', 'A small slope on vertical faces so a molded or cast part can release from its mold.', 'Drafts are often around 1 to 3 degrees. The drawing exaggerates the angle so you can see it.'),

  T('manifold', 'Manifold', 'Mesh and printing', 'watertight, closed mesh', 'A mesh where every edge joins exactly two faces and there are no holes, so it clearly encloses a volume.', 'Slicers expect a manifold mesh to know what is inside the part.'),
  T('nonmanifold', 'Non-manifold', 'Mesh and printing', 'open edge, bad geometry', 'Geometry where an edge touches more or fewer than two faces, such as three faces sharing one edge or a lone open edge. Inside and outside become undefined.', 'Mesh repair tools in slicers and modeling programs can often fix it.'),
  T('overhang', 'Overhang', 'Mesh and printing', 'unsupported surface', 'A part of the model that sticks out over empty space, so the printer would lay plastic onto nothing.', 'A common rule of thumb is that surfaces steeper than about 45 degrees from vertical need support. The real limit depends on printer, material and cooling.'),
  T('bbox', 'Bounding box', 'Mesh and printing', 'envelope, extents', 'The smallest box, lined up with the axes, that fully contains an object.', 'Its X, Y and Z sizes tell you whether a part fits on the print bed.')
];
