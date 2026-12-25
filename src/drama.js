// The story's pictures, with the point each one pans from and to (shares of its width, for tall screens), and its height on wide ones.
import open1 from "./art/scenes/open1.webp"; import open2 from "./art/scenes/open2.webp"; import open3 from "./art/scenes/open3.webp"; import open4 from "./art/scenes/open4.webp"; import open5 from "./art/scenes/open5.webp"; import open6 from "./art/scenes/open6.webp"; import ending from "./art/scenes/ending.webp";
export const OPENING = [[open1, "open1", 14, 78], [open2, "open2", 74, 88], [open3, "open3", 8, 62], [open4, "open4", 14, 74], [open5, "open5", 36, 88], [open6, "open6", 34, 60]], ENDING = [[ending, "end1", 22, 97, 96]];
export const storyPics = [...OPENING, ...ENDING].map(s => s[0]);
