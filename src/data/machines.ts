import excavator from '../assets/cutouts/excavator.webp';
import crane from '../assets/cutouts/crane.webp';

/** The machine in the home page's opening. To swap it, change this one word to 'crane' and build again. */
export const heroMachine: 'excavator' | 'crane' = 'excavator';

/**
 * What each machine brings with it: its still, its description, and where the labels sit around it.
 * `dots` are where the pointers land on the still; once the machine moves, it reports them itself.
 * `label` places the company number (left and top on wide screens, top on phones); `lift` closes the air above on phones.
 */
export const machines = {
  excavator: {
    still: excavator, alt: 'Illustration of a white tracked excavator with its bucket raised',
    dots: [[429, 541], [808, 290]], label: ['78.4%', '28.5%', '6%'], lift: '-10cqw',
  },
  crane: {
    still: crane, alt: 'Illustration of a white tower crane lifting an orange steel beam',
    dots: [[538, 482], [859, 524]], label: ['57.6%', '71%', '72%'], lift: '-5cqw',
  },
};
