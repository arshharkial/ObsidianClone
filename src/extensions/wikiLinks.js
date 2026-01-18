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
                mousedown: (e, view) => {
                    const target = e.target;
                    if (target.classList.contains(wikiLinkClass)) {
                        const linkTarget = target.getAttribute("data-link-target");
                        if (linkTarget && onLinkClick) {
                            e.preventDefault();
                            onLinkClick(linkTarget);
                        }
                    }
                }
            }
        }
    );
};
