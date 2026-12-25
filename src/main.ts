// The ending is not connected to the game yet, because the ranks before it are
// not built. `VITE_ENDING=1 npm run dev` plays it alone. Other builds leave its
// code out.
if (import.meta.env.VITE_ENDING) void import("./ui/ending");
else void import("./office");

export {};
