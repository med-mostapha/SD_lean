export const THEME_KEY = "sdlearn:theme";

/**
 * Runs in <head> before the first paint (see layout.tsx), so there is no flash.
 * Default theme is dark; the saved choice wins.
 * Kept in a module without "use client" so the root layout (a Server Component) can read the string.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}");if(t!=="light"&&t!=="dark")t="dark";document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;
