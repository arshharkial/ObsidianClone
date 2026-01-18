import {
    Decoration,
    ViewPlugin,
    MatchDecorator,
} from "@codemirror/view";

// CSS class for the link
const wikiLinkClass = "cm-wiki-link";

export const wikiLinkPlugin = (onLinkClick) => {
    const decorator = new MatchDecorator({
        regexp: /\[\[([^\]]+)\]\]/g,
        decoration: (match, view, pos) => {
            return Decoration.mark({
                class: wikiLinkClass,
                tagName: "span",
                attributes: {
                    "data-link-target": match[1],
                    "title": `Go to ${match[1]}`
                }
            });
        }
    });

    return ViewPlugin.fromClass(
        class {
            constructor(view) {
                this.decorations = decorator.createDeco(view);
            }
            update(update) {
                if (update.docChanged || update.viewportChanged) {
                    this.decorations = decorator.createDeco(update.view);
                }
            }
        },
        {
            decorations: (v) => v.decorations,
            eventHandlers: {
                click: (e, view) => {
                    const target = e.target.closest(`.${wikiLinkClass}`);
                    if (target) {
                        const linkTarget = target.getAttribute("data-link-target");
                        // User asked to stick to Cmd/Ctrl + Click
                        if (e.metaKey || e.ctrlKey) {
                            if (linkTarget && onLinkClick) {
                                e.preventDefault();
                                onLinkClick(linkTarget);
                            }
                        }
                    }
                },
                mousemove: (e, view) => {
                    const target = e.target.closest(`.${wikiLinkClass}`);
                    if (target) {
                        if (e.metaKey || e.ctrlKey) {
                            view.contentDOM.style.cursor = 'pointer';
                        } else {
                            view.contentDOM.style.cursor = 'text';
                        }
                    } else {
                        view.contentDOM.style.cursor = 'auto';
                    }
                }
            }
        }
    );
};
