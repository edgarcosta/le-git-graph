function getContentView() {
    // Prefer the inner repository content container so we do not wipe the
    // outer turbo frame that GitHub uses for page navigation.
    var selectors = [
        "#repo-content-pjax-container",
        ".repository-content",
        ".clearfix"
    ];

    for (var i = 0; i < selectors.length; i++) {
        var contentView = document.querySelector(selectors[i]);
        if (contentView) {
            return contentView;
        }
    }

    var turboFrame = document.getElementById("repo-content-turbo-frame");
    if (turboFrame) {
        return turboFrame;
    }

    console.error("[Le Git Graph] Could not find content view");
    return null;
}
