import content from "../../config/content.js";
import sections from "../../config/sections.js";
import site from "../../config/site.js";

const app = document.querySelector("#app");

async function loadSection(name) {
    const response = await fetch(`./src/sections/${name}.html`);

    if (!response.ok) {
        throw new Error(`Could not load section: ${name}`);
    }

    return response.text();
}

function setText(selector, value) {
    const element = document.querySelector(selector);

    if (element) {
        element.textContent = value;
    }
}

function safeExternalUrl(value) {
    if (typeof value !== "string" || value.trim() === "") {
        return null;
    }

    try {
        const url = new URL(value, window.location.href);
        return ["http:", "https:"].includes(url.protocol) && url.hostname ? url.href : null;
    } catch {
        return null;
    }
}

function iconClasses(icon) {
    return typeof icon === "string" && /^bi-[a-z0-9-]{1,60}$/.test(icon)
        ? ["bi", icon]
        : ["bi", "bi-link-45deg"];
}

function renderSocialCards(items = content.social.cards) {
    const grid = document.querySelector("[data-social-grid]");

    if (!grid) {
        return;
    }

    grid.replaceChildren();
    items.forEach((item) => {
        const href = safeExternalUrl(item.url);
        const card = document.createElement(href ? "a" : "article");
        const brand = typeof item.brand === "string" && /^[a-z-]{1,30}$/.test(item.brand)
            ? item.brand
            : "default";
        card.className = `social-card social-card--${brand}`;
        if (href) {
            card.href = href;
            card.target = "_blank";
            card.rel = "noopener noreferrer";
        } else {
            card.tabIndex = 0;
        }

        const icon = document.createElement("span");
        icon.className = "social-card__icon";
        icon.setAttribute("aria-hidden", "true");

        const iconElement = document.createElement(brand === "default" ? "i" : "span");
        if (brand === "default") {
            iconElement.classList.add(...iconClasses(item.icon));
        } else {
            iconElement.className = "social-card__mark";
            iconElement.textContent = brand === "facebook" ? "f" : brand === "tiktok" ? "T" : "G";
        }
        icon.append(iconElement);

        const title = document.createElement("h3");
        title.textContent = item.name || item.label || "Visit us online";

        const description = document.createElement("p");
        description.textContent = item.description || "Visit us online";

        card.append(icon, title, description);
        if (item.status) {
            const status = document.createElement("span");
            status.className = "social-card__status";
            status.textContent = item.status;
            card.append(status);
        }
        grid.append(card);
    });
}

function initializeImagePreviewModal() {
    const dialog = document.querySelector("[data-image-preview-modal]");
    const dialogImage = dialog?.querySelector("[data-image-preview-modal-image]");
    const dialogTitle = dialog?.querySelector("[data-image-preview-modal-title]");
    const dialogClose = dialog?.querySelector("[data-image-preview-modal-close]");

    if (!dialog || !dialogImage || !dialogTitle || !dialogClose) {
        return;
    }

    let activeTrigger = null;
    document.addEventListener("click", (event) => {
        const trigger = event.target.closest("[data-image-preview]");
        if (!trigger || !trigger.dataset.previewImage || dialog.open) {
            return;
        }

        activeTrigger = trigger;
        dialogImage.src = trigger.dataset.previewImage;
        dialogImage.alt = trigger.dataset.previewAlt || "";
        dialogTitle.textContent = trigger.dataset.previewTitle || "Image preview";
        dialog.showModal();
        dialog.dispatchEvent(new Event("image-preview-open", { bubbles: true }));
    });

    dialogClose.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
    dialog.addEventListener("close", () => activeTrigger?.focus());
}

function renderServicesCarousel(items = content.services.gallery) {
    const carousel = document.querySelector("[data-services-carousel]");

    if (!carousel) {
        return;
    }

    const viewport = carousel.querySelector("[data-services-viewport]");
    const track = carousel.querySelector("[data-services-track]");
    const previousButton = carousel.querySelector("[data-services-previous]");
    const nextButton = carousel.querySelector("[data-services-next]");
    const imagePreviewModal = document.querySelector("[data-image-preview-modal]");

    if (!viewport || !track || !previousButton || !nextButton) {
        return;
    }

    const galleryItems = Array.isArray(items)
        ? items.filter((item) => item && typeof item.image === "string" && item.image.trim() !== "")
        : [];
    if (galleryItems.length === 0) {
        carousel.hidden = true;
        return;
    }

    track.replaceChildren();
    galleryItems.forEach((item, index) => {
        const title = typeof item.title === "string" && item.title.trim()
            ? item.title
            : `Service example ${index + 1}`;
        const alt = typeof item.alt === "string" && item.alt.trim() ? item.alt : title;
        const slide = document.createElement("article");
        slide.className = "services-carousel__slide";
        slide.setAttribute("role", "group");
        slide.setAttribute("aria-roledescription", "slide");
        slide.setAttribute("aria-label", `${index + 1} of ${galleryItems.length}: ${title}`);

        const imageButton = document.createElement("button");
        imageButton.className = "services-carousel__image-button";
        imageButton.type = "button";
        imageButton.dataset.imagePreview = "";
        imageButton.dataset.previewImage = item.image;
        imageButton.dataset.previewAlt = alt;
        imageButton.dataset.previewTitle = title;
        imageButton.setAttribute("aria-label", `View larger image: ${title}`);

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = alt;
        image.loading = "lazy";
        image.decoding = "async";
        imageButton.append(image);

        const caption = document.createElement("p");
        caption.className = "services-carousel__caption";
        caption.textContent = title;

        slide.append(imageButton, caption);
        track.append(slide);
    });

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let autoplayTimer;

    function getStep() {
        const firstSlide = track.firstElementChild;
        if (!firstSlide) {
            return 0;
        }

        const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
        return firstSlide.getBoundingClientRect().width + gap;
    }

    function getVisibleCount() {
        const step = getStep();
        return step > 0 ? Math.max(1, Math.round(viewport.clientWidth / step)) : 1;
    }

    function updateControls() {
        const noOverflow = viewport.scrollWidth <= viewport.clientWidth + 1;
        const disabled = noOverflow || galleryItems.length <= getVisibleCount();
        previousButton.disabled = disabled;
        nextButton.disabled = disabled;
    }

    function moveCarousel(direction) {
        const step = getStep();
        const maxScroll = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
        if (step === 0 || maxScroll === 0) {
            return;
        }

        const target = viewport.scrollLeft + step * direction;
        const nextPosition = target > maxScroll + 1
            ? 0
            : target < -1
                ? maxScroll
                : Math.max(0, Math.min(target, maxScroll));
        viewport.scrollTo({
            left: nextPosition,
            behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        });
    }

    function stopAutoplay() {
        window.clearInterval(autoplayTimer);
        autoplayTimer = undefined;
    }

    function startAutoplay() {
        stopAutoplay();
        if (prefersReducedMotion.matches || document.hidden || imagePreviewModal?.open
            || carousel.matches(":hover") || carousel.contains(document.activeElement)
            || galleryItems.length <= getVisibleCount()) {
            return;
        }

        autoplayTimer = window.setInterval(() => moveCarousel(1), 5000);
    }

    previousButton.addEventListener("click", () => moveCarousel(-1));
    nextButton.addEventListener("click", () => moveCarousel(1));
    carousel.addEventListener("mouseenter", stopAutoplay);
    carousel.addEventListener("mouseleave", startAutoplay);
    carousel.addEventListener("focusin", stopAutoplay);
    carousel.addEventListener("focusout", () => window.setTimeout(startAutoplay, 0));
    carousel.addEventListener("pointerdown", stopAutoplay);
    carousel.addEventListener("pointerup", () => window.setTimeout(startAutoplay, 2500));
    document.addEventListener("image-preview-open", stopAutoplay);
    imagePreviewModal?.addEventListener("close", startAutoplay);
    window.addEventListener("resize", () => {
        updateControls();
        startAutoplay();
    });
    document.addEventListener("visibilitychange", startAutoplay);
    prefersReducedMotion.addEventListener("change", startAutoplay);

    updateControls();
    startAutoplay();
}

function renderProducts() {
    const grid = document.querySelector("[data-products-grid]");

    if (!grid || !Array.isArray(content.products.items)) {
        return;
    }

    grid.replaceChildren();
    content.products.items.forEach((product) => {
        const card = document.createElement("article");
        card.className = "product-card";

        const media = document.createElement("div");
        media.className = "product-card__media";

        if (product.image) {
            const image = document.createElement("img");
            image.src = product.image;
            image.alt = product.title || "";
            image.loading = "lazy";
            media.append(image);
        } else {
            const placeholder = document.createElement("div");
            placeholder.className = "product-card__placeholder";
            placeholder.setAttribute("aria-hidden", "true");

            const icon = document.createElement("i");
            icon.className = `bi ${product.icon || "bi-image"}`;
            placeholder.append(icon);
            media.append(placeholder);
        }

        const details = document.createElement("div");
        details.className = "product-card__details";

        const title = document.createElement("h3");
        title.textContent = product.title;

        const description = document.createElement("p");
        description.textContent = product.description;

        const previewButton = document.createElement("button");
        previewButton.className = "product-card__trigger";
        previewButton.type = "button";
        previewButton.dataset.imagePreview = "";
        previewButton.dataset.previewImage = product.image || "";
        previewButton.dataset.previewAlt = product.title || "";
        previewButton.dataset.previewTitle = product.title || "Product image";
        previewButton.setAttribute("aria-label", `View larger image: ${product.title || "product"}`);
        const previewIcon = document.createElement("i");
        previewIcon.className = "bi bi-arrows-angle-expand";
        previewIcon.setAttribute("aria-hidden", "true");
        previewButton.append(previewIcon);

        details.append(title, description);
        card.append(media, details, previewButton);
        grid.append(card);
    });
}

function renderDigitalStampCard() {
    const grid = document.querySelector("[data-stamp-grid]");
    const progress = document.querySelector("[data-stamp-progress]");
    const progressBar = document.querySelector("[data-stamp-progress-bar]");
    const total = Math.max(1, Math.floor(Number(content.digitalStampCard.stampsRequired) || 1));
    const earned = Math.min(total, Math.max(0, Math.floor(Number(content.digitalStampCard.stampsEarned) || 0)));

    if (grid) {
        grid.replaceChildren();
        for (let index = 0; index < total; index += 1) {
            const slot = document.createElement("li");
            slot.className = `stamp-slot${index < earned ? " is-earned" : ""}`;
            slot.setAttribute("aria-label", `Stamp ${index + 1}: ${index < earned ? "earned" : "not yet earned"}`);

            const icon = document.createElement("i");
            icon.className = `bi ${index < earned ? "bi-cup-hot-fill" : "bi-plus-lg"}`;
            icon.setAttribute("aria-hidden", "true");
            slot.append(icon);
            grid.append(slot);
        }
    }

    setText("[data-stamp-count]", `${earned} of ${total} stamps`);
    setText("[data-stamp-next-reward]", earned === total
        ? "Your sample card is full!"
        : `Collect ${total - earned} more ${total - earned === 1 ? "stamp" : "stamps"} to unlock a free mango milk tea.`);

    if (progress) {
        progress.setAttribute("aria-valuemax", String(total));
        progress.setAttribute("aria-valuenow", String(earned));
        progress.setAttribute("aria-valuetext", `${earned} of ${total} sample stamps earned`);
    }

    if (progressBar) {
        progressBar.style.width = `${(earned / total) * 100}%`;
    }
}

function renderOrderOptions(links = []) {
    const grid = document.querySelector("[data-order-grid]");

    if (!grid) {
        return;
    }

    grid.replaceChildren();
    const publicLinks = links.filter((link) => link.type === "ordering" && safeExternalUrl(link.url));

    if (publicLinks.length > 0) {
        publicLinks.forEach((link) => {
            const item = document.createElement("a");
            item.className = "order-option";
            item.href = safeExternalUrl(link.url);
            item.target = "_blank";
            item.rel = "noopener noreferrer";

            const icon = document.createElement("i");
            icon.classList.add(...iconClasses(link.icon), "order-option__icon");
            icon.setAttribute("aria-hidden", "true");

            const details = document.createElement("div");
            const title = document.createElement("h3");
            title.textContent = link.label;
            const status = document.createElement("p");
            status.textContent = "Open ordering link";
            details.append(title, status);

            const arrow = document.createElement("i");
            arrow.className = "bi bi-arrow-up-right";
            arrow.setAttribute("aria-hidden", "true");

            item.append(icon, details, arrow);
            grid.append(item);
        });
        return;
    }

    site.orderingActions.forEach((action) => {
        const item = document.createElement("article");
        item.className = "order-option";
        item.id = `order-${action.id}`;

        const image = document.createElement("img");
        image.src = action.logo;
        image.alt = "";
        image.loading = "lazy";

        const details = document.createElement("div");
        const title = document.createElement("h3");
        title.textContent = action.label;
        const status = document.createElement("p");
        status.textContent = "Official ordering link coming soon";
        details.append(title, status);

        const icon = document.createElement("i");
        icon.className = "bi bi-arrow-down-right";
        icon.setAttribute("aria-hidden", "true");

        item.append(image, details, icon);
        grid.append(item);
    });
}

function renderPublicBranches(branches = []) {
    const section = document.querySelector("[data-public-branches]");
    const list = document.querySelector("[data-branch-list]");
    if (!section || !list) {
        return;
    }

    list.replaceChildren();
    section.hidden = branches.length === 0;
    branches.forEach((branch) => {
        const item = document.createElement("article");
        item.className = "footer-branch";

        const title = document.createElement("h3");
        title.textContent = branch.name;
        item.append(title);

        if (branch.address) {
            const address = document.createElement("p");
            address.textContent = branch.address;
            item.append(address);
        }

        if (branch.phone) {
            const phoneValue = String(branch.phone);
            const phoneLink = document.createElement("a");
            phoneLink.href = `tel:${phoneValue.replace(/[^+0-9]/g, "")}`;
            phoneLink.textContent = phoneValue;
            item.append(phoneLink);
        }

        list.append(item);
    });
}

function renderFloatingActions(links = []) {
    const root = document.createElement("nav");
    root.className = "floating-actions";
    root.setAttribute("aria-label", "Contact and ordering options");

    const publicLinks = links.filter((item) => item.type === "ordering" && safeExternalUrl(item.url));
    if (publicLinks.length > 0) {
        publicLinks.slice(0, 3).forEach((action) => {
            const link = document.createElement("a");
            link.className = "floating-actions__button";
            link.href = safeExternalUrl(action.url);
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.title = `Order with ${action.label}`;
            link.setAttribute("aria-label", `Order with ${action.label}`);
            link.style.setProperty("--action-color", "#285a42");

            const icon = document.createElement("i");
            icon.classList.add(...iconClasses(action.icon));
            icon.setAttribute("aria-hidden", "true");
            link.append(icon);
            root.append(link);
        });
    }

    site.orderingActions.forEach((action) => {
        if (action.id === "phone") {
            const details = document.createElement("details");
            details.className = "floating-actions__phone";

            const summary = document.createElement("summary");
            summary.className = "floating-actions__button floating-actions__phone-button";
            summary.title = "Choose a phone number to call";
            summary.setAttribute("aria-label", "Choose a phone number to call");
            summary.style.setProperty("--action-color", action.color);

            const image = document.createElement("img");
            image.src = action.logo;
            image.alt = "";
            image.loading = "lazy";
            summary.append(image);

            const options = document.createElement("div");
            options.className = "floating-actions__phone-options";

            const heading = document.createElement("h2");
            heading.textContent = "Call EJMT Digital Printing Services";
            options.append(heading);

            action.phoneNumbers.forEach((phoneNumber) => {
                const phoneLink = document.createElement("a");
                phoneLink.href = phoneNumber.href;
                phoneLink.textContent = phoneNumber.label;
                phoneLink.setAttribute("aria-label", `Call ${phoneNumber.label}`);
                options.append(phoneLink);
            });

            details.append(summary, options);
            root.append(details);
            return;
        }

        const link = document.createElement("a");
        link.className = "floating-actions__button";
        link.href = action.href;
        link.title = `Message us on ${action.label}`;
        link.setAttribute("aria-label", `Message us on ${action.label}`);
        link.style.setProperty("--action-color", action.color);
        if (action.target) {
            link.target = action.target;
            link.rel = action.rel;
        }

        const image = document.createElement("img");
        image.src = action.logo;
        image.alt = "";
        image.loading = "lazy";
        link.append(image);
        root.append(link);
    });

    document.body.append(root);
}

function initializeMobileNavigation() {
    const toggle = document.querySelector("[data-menu-toggle]");
    const navigation = document.querySelector("[data-mobile-navigation]");

    if (!toggle || !navigation) {
        return;
    }

    const closeMenu = () => {
        toggle.setAttribute("aria-expanded", "false");
        navigation.classList.remove("is-open");
    };

    toggle.addEventListener("click", () => {
        const isOpen = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", String(!isOpen));
        navigation.classList.toggle("is-open", !isOpen);
    });

    navigation.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });
}

function initializeCustomerAuthModal() {
    const triggers = document.querySelectorAll("[data-customer-modal-url]");
    if (triggers.length === 0) {
        return;
    }

    const dialog = document.createElement("dialog");
    dialog.className = "customer-auth-modal";
    dialog.setAttribute("aria-labelledby", "customer-auth-modal-title");

    const closeButton = document.createElement("button");
    closeButton.className = "customer-auth-modal__close";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close customer account form");
    closeButton.innerHTML = '<i class="bi bi-x-lg" aria-hidden="true"></i>';

    const content = document.createElement("div");
    content.className = "customer-auth-modal__content";
    content.setAttribute("aria-live", "polite");
    dialog.append(closeButton, content);
    document.body.append(dialog);

    let activeRequest = 0;
    let triggerElement = null;

    const showMessage = (message) => {
        content.replaceChildren();
        const paragraph = document.createElement("p");
        paragraph.className = "customer-auth-modal__message";
        paragraph.textContent = message;
        content.append(paragraph);
    };

    const renderForm = (markup) => {
        const source = new DOMParser().parseFromString(markup, "text/html");
        const main = source.querySelector("main");
        if (!main) {
            throw new Error("Customer form content was unavailable.");
        }

        content.replaceChildren(...Array.from(main.childNodes, (node) => document.importNode(node, true)));
        const heading = content.querySelector("h1");
        if (heading) {
            heading.id = "customer-auth-modal-title";
        }
        content.querySelector('input:not([type="hidden"])')?.focus();
    };

    const openForm = async (url, trigger) => {
        const requestId = ++activeRequest;
        triggerElement = trigger;
        if (!dialog.open) {
            dialog.showModal();
        }
        showMessage("Loading customer account form…");

        try {
            const response = await fetch(url, { headers: { Accept: "text/html" }, credentials: "same-origin" });
            if (!response.ok) {
                throw new Error(`Customer form returned ${response.status}`);
            }
            if (new URL(response.url).pathname.endsWith("/customer/account.php")) {
                window.location.assign(response.url);
                return;
            }
            const markup = await response.text();
            if (requestId === activeRequest && dialog.open) {
                renderForm(markup);
            }
        } catch (error) {
            console.error("Customer account form could not load.", error);
            if (requestId === activeRequest && dialog.open) {
                showMessage("The customer account form could not load. Please try again.");
            }
        }
    };

    closeButton.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
        if (event.target === dialog) {
            dialog.close();
        }
    });
    dialog.addEventListener("close", () => triggerElement?.focus());

    content.addEventListener("submit", async (event) => {
        const form = event.target;
        if (!(form instanceof HTMLFormElement)) {
            return;
        }
        event.preventDefault();
        showMessage("Submitting…");

        try {
            const response = await fetch(form.action, {
                method: form.method || "POST",
                body: new FormData(form),
                credentials: "same-origin",
                headers: { Accept: "text/html" },
            });
            const accountPath = "/customer/account.php";
            if (new URL(response.url).pathname.endsWith(accountPath)) {
                window.location.assign(response.url);
                return;
            }
            renderForm(await response.text());
        } catch (error) {
            console.error("Customer account form could not submit.", error);
            showMessage("The form could not be submitted. Please try again.");
        }
    });

    content.addEventListener("click", (event) => {
        const link = event.target.closest('a[href*="/customer/"]');
        if (!link) {
            return;
        }
        const url = new URL(link.href, window.location.href);
        if (!/(?:login|register)\.php$/.test(url.pathname)) {
            return;
        }
        event.preventDefault();
        openForm(url.href, triggerElement);
    });

    triggers.forEach((trigger) => {
        trigger.addEventListener("click", (event) => {
            event.preventDefault();
            openForm(trigger.dataset.customerModalUrl, trigger);
        });
    });
}

function applyContent(publicData = null) {
    const business = publicData?.business;
    const businessName = business?.name || site.name;
    document.title = `${businessName} | Mango Milk Tea`;
    const descriptionMeta = document.querySelector('meta[name="description"]');
    if (descriptionMeta) {
        descriptionMeta.content = business?.description || business?.tagline || content.hero.description;
    }
    document.querySelectorAll("[data-site-name]").forEach((element) => {
        element.textContent = businessName;
    });

    setText("[data-hero-eyebrow]", content.hero.eyebrow);
    setText("[data-hero-title]", content.hero.title);
    setText("[data-hero-highlight]", content.hero.highlight);
    setText("[data-hero-description]", content.hero.description);
    setText("[data-services-eyebrow]", content.services.eyebrow);
    setText("[data-services-title-main]", content.services.title.main);
    setText("[data-services-title-highlight]", content.services.title.highlight);
    setText("[data-services-description]", content.services.description);
    setText("[data-hero-primary-label]", content.hero.primaryLabel);
    setText("[data-hero-secondary-label]", content.hero.secondaryLabel);
    setText("[data-products-eyebrow]", content.products.eyebrow);
    setText("[data-products-title-main]", content.products.title);
    setText("[data-products-title-highlight]", content.products.highlight);
    setText("[data-products-description]", content.products.description);
    setText("[data-stamp-eyebrow]", content.digitalStampCard.eyebrow);
    setText("[data-stamp-title-main]", content.digitalStampCard.title);
    setText("[data-stamp-title-highlight]", content.digitalStampCard.highlight);
    setText("[data-stamp-description]", content.digitalStampCard.description);
    setText("[data-stamp-card-label]", content.digitalStampCard.cardLabel);
    setText("[data-stamp-member-name]", content.digitalStampCard.memberName);
    setText("[data-stamp-card-number]", content.digitalStampCard.cardNumber);
    setText("[data-stamp-reward-title]", content.digitalStampCard.rewardTitle);
    setText("[data-stamp-next-reward]", content.digitalStampCard.rewardDescription);
    setText("[data-stamp-action-label]", content.digitalStampCard.buttonLabel);
    setText("[data-stamp-preview-note]", content.digitalStampCard.previewNote);
    setText("[data-social-eyebrow]", content.social.eyebrow);
    setText("[data-social-title]", content.social.title);
    setText("[data-social-highlight]", content.social.highlight);
    setText("[data-social-description]", content.social.description);
    setText("[data-order-title]", content.social.orderTitle);
    setText("[data-order-description]", content.social.orderDescription);
    setText("[data-footer-description]", content.footer.description);
    setText("[data-footer-copyright]", `© ${new Date().getFullYear()} Terra Mango. ${content.footer.copyright}`);

    if (business?.tagline) {
        setText("[data-hero-eyebrow]", business.tagline);
    }
    if (business?.description) {
        setText("[data-hero-description]", business.description);
        setText("[data-footer-description]", business.description);
    }
    setText("[data-footer-copyright]", `© ${new Date().getFullYear()} ${businessName}. ${content.footer.copyright}`);

    const heroImage = document.querySelector("[data-hero-image]");
    if (heroImage) {
        heroImage.src = site.heroImage;
    }

    const links = Array.isArray(publicData?.links) ? publicData.links : [];
    renderServicesCarousel();
    renderProducts();
    renderDigitalStampCard();
    renderOrderOptions(links);
    renderPublicBranches(Array.isArray(publicData?.branches) ? publicData.branches : []);
    const stampAction = document.querySelector("[data-stamp-action]");
    if (stampAction) {
        stampAction.href = content.digitalStampCard.buttonUrl;
    }
}

async function loadPublicBusiness() {
    if (typeof site.businessSlug !== "string" || site.businessSlug.trim() === "") {
        return null;
    }

    try {
        const response = await fetch(`./public-business.php?slug=${encodeURIComponent(site.businessSlug)}`, {
            headers: { Accept: "application/json" },
        });
        if (!response.ok) {
            throw new Error(`Public business data returned ${response.status}`);
        }

        const payload = await response.json();
        return payload && typeof payload.data === "object" ? payload.data : null;
    } catch (error) {
        console.error("Public business data could not be loaded; using the local page content.", error);
        return null;
    }
}

async function renderWebsite() {
    if (!app) {
        return;
    }

    try {
        const [markup, publicData] = await Promise.all([
            Promise.all(sections.map(loadSection)),
            loadPublicBusiness(),
        ]);
        app.replaceChildren();
        markup.forEach((section) => app.insertAdjacentHTML("beforeend", section));

        applyContent(publicData);
        initializeImagePreviewModal();
        initializeMobileNavigation();
        initializeCustomerAuthModal();
        renderFloatingActions(publicData?.links || []);
    } catch (error) {
        app.innerHTML = '<p class="page-status" role="alert">Terra Mango could not load. Please refresh the page.</p>';
        console.error("Terra Mango page rendering failed:", error);
    }
}

renderWebsite();
