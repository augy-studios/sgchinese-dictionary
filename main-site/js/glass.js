// What is liquid glass here: the header and the theme window, which float over
// the page. The search row and the cards are content, so they stay plain.

import { startGlass } from "./glass-page.js";

startGlass({ lens: [".glass-header", ".modal"] });
