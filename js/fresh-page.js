// js/fresh-page.js
// GitHub Pages lets browsers reuse a cached HTML page for 10 minutes, so after an
// upload a user can still get the old page. The ?v= numbers only refresh JS and
// CSS, not the page itself. This asks the server for the page's current date and
// reloads once if the copy on screen is older.
// Load it as a classic script at the top of <head>, before anything heavy.
(function () {
    if (!/^https?:$/.test(location.protocol)) return;

    fetch(location.href, { cache: 'no-cache', credentials: 'same-origin' }).then(function (response) {
        const header = response.headers.get('Last-Modified');
        if (!response.ok || response.redirected || !header) return;
        const serverTime = Date.parse(header);
        const pageTime = Date.parse(document.lastModified);
        if (!(serverTime > pageTime)) return;

        // At most one reload per published version, so this can never loop.
        const key = 'fresh-page:' + location.pathname;
        if (sessionStorage.getItem(key) === header) return;
        sessionStorage.setItem(key, header);

        // Someone who already started working is not interrupted; the next visit is fresh.
        if (navigator.userActivation && navigator.userActivation.hasBeenActive) return;
        location.reload();
    }).catch(function () {
        // Offline or blocked storage: keep the page as it is.
    });
})();
