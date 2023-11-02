# Design principles

The list:

1. Mobile first design
2. Higher elevation = lighter background colors
3. Block elements should be extrinsically sized in the inline dimension (i.e. width).

## Block elements should be extrinsically sized in the inline dimension (i.e. width)

Rationale:
* It's how block sizing works by default.
* Violating it leads to weird problems, like cards that pop between different sizes when showing/hiding content inside them.

What it means:
* Give things a set width if they don't have one already. Use max-width to make things responsive.
* Be careful using flex with centered or space-betweened content.
