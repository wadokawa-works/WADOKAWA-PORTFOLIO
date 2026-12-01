document.querySelectorAll("[data-scroll-to]").forEach((button) => {
    button.addEventListener("click", () => {
        document.getElementById(button.dataset.scrollTo)?.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });
});

const workFilters = document.querySelectorAll(".work-filter");
const workCards = document.querySelectorAll(".work-card");

workFilters.forEach((filter) => {
    filter.addEventListener("click", () => {
        const category = filter.dataset.category;

        workFilters.forEach((item) => {
            const active = item === filter;
            item.classList.toggle("is-active", active);
            item.setAttribute("aria-pressed", String(active));
        });

        workCards.forEach((card) => {
            const categories = card.dataset.category?.split(" ") ?? [];
            const visible = category === "all" || categories.includes(category);

            card.classList.toggle("is-hidden", !visible);
        });
    });
});

const workDialog = document.querySelector("#work-dialog");
const workDialogMedia = document.querySelector("#work-dialog-media");
const workDialogTitle = document.querySelector("#work-dialog-title");
const workDialogDescription = document.querySelector("#work-dialog-description");
const closeWorkDialog = document.querySelector("#close-work-dialog");

document.querySelectorAll(".work-preview").forEach((preview) => {
    preview.addEventListener("click", () => {
        workDialogMedia.replaceChildren();

        if (preview.dataset.previewType === "youtube") {
            const iframe = document.createElement("iframe");
            iframe.src = preview.dataset.previewSrc;
            iframe.title = preview.dataset.previewTitle;
            iframe.allow = "autoplay; encrypted-media; picture-in-picture";
            iframe.allowFullscreen = true;
            workDialogMedia.append(iframe);
        } else if (preview.dataset.previewType === "image") {
            const image = document.createElement("img");
            image.src = preview.dataset.previewSrc;
            image.alt = preview.dataset.previewTitle;
            workDialogMedia.append(image);
        } else if (preview.dataset.previewType === "placeholder") {
            const placeholder = document.createElement("div");
            placeholder.className = "youtube-placeholder";
            placeholder.setAttribute("role", "img");
            placeholder.setAttribute("aria-label", preview.dataset.previewDescription);
            preview.querySelectorAll("span").forEach((item) => {
                placeholder.append(item.cloneNode(true));
            });
            workDialogMedia.append(placeholder);
        } else {
            const video = document.createElement("video");
            video.src = preview.dataset.previewSrc;
            video.autoplay = true;
            video.muted = true;
            video.loop = true;
            video.playsInline = true;
            video.controls = true;
            workDialogMedia.append(video);
        }

        workDialogTitle.textContent = preview.dataset.previewTitle;
        workDialogDescription.textContent = preview.dataset.previewDescription;
        workDialog?.showModal();
    });
});

closeWorkDialog?.addEventListener("click", () => {
    workDialog?.close();
});

workDialog?.addEventListener("close", () => {
    workDialogMedia.replaceChildren();
});

workDialog?.addEventListener("click", (event) => {
    if (event.target === workDialog) {
        workDialog.close();
    }
});

const contactDialog = document.querySelector("#contact-dialog");
const openContactForm = document.querySelector("#open-contact-form");
const closeContactForm = document.querySelector("#close-contact-form");
const contactForm = document.querySelector("#contact-form");
const contactSuccess = document.querySelector("#contact-success");

openContactForm?.addEventListener("click", () => {
    contactForm.hidden = false;
    contactSuccess.hidden = true;
    contactDialog?.showModal();
});

closeContactForm?.addEventListener("click", () => {
    contactDialog?.close();
});

contactDialog?.addEventListener("click", (event) => {
    if (event.target === contactDialog) {
        contactDialog.close();
    }
});

contactForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const emailField = contactForm.elements.namedItem("email");
    let replyToField = contactForm.elements.namedItem("_replyto");
    if (!replyToField) {
        replyToField = document.createElement("input");
        replyToField.type = "hidden";
        replyToField.name = "_replyto";
        contactForm.append(replyToField);
    }
    replyToField.value = emailField.value;

    const submitButton = contactForm.querySelector(".contact-form__submit");
    submitButton.disabled = true;
    submitButton.textContent = "送信中...";

    fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: {
            Accept: "application/json"
        }
    })
        .then(async (response) => {
            if (!response.ok) {
                const data = await response.json().catch(() => null);
                throw new Error(data?.errors?.[0]?.message || "送信に失敗しました");
            }

            contactForm.hidden = true;
            contactSuccess.hidden = false;
            contactSuccess.classList.remove("is-visible");
            requestAnimationFrame(() => contactSuccess.classList.add("is-visible"));

            window.setTimeout(() => {
                contactDialog?.close();
                contactForm.reset();
                submitButton.disabled = false;
                submitButton.textContent = "メールで相談する ↗";
                document.querySelector("#contact")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }, 1800);
        })
        .catch((error) => {
            submitButton.disabled = false;
            submitButton.textContent = "メールで相談する ↗";
            alert(error.message || "送信に失敗しました。時間をおいて再度お試しください。");
        });
});
