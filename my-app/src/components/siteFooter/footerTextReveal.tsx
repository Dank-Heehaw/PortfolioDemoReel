"use client";

import { useEffect } from "react";
import gsap from "gsap";

export default function FooterTextReveal() {
    useEffect(() => {
        const footer = document.getElementById("footer");
        const elements = footer?.querySelectorAll<HTMLElement>("[data-footer-reveal]");

        if (!footer || !elements?.length) {
            return;
        }

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        if (!("IntersectionObserver" in window)) {
            return;
        }

        const revealElements = Array.from(elements).filter(
            (element) => element.dataset.footerReveal !== "wipe",
        );
        const wipeElements = Array.from(elements).filter(
            (element) => element.dataset.footerReveal === "wipe",
        );

        gsap.set(revealElements, { autoAlpha: 0, y: 24 });
        gsap.set(wipeElements, {
            autoAlpha: 1,
            clipPath: "inset(0 100% 0 0)",
        });

        const observer = new IntersectionObserver((entries) => {
            const visibleElements = entries
                .filter(
                    (entry): entry is IntersectionObserverEntry & { target: HTMLElement } =>
                        entry.isIntersecting && entry.target instanceof HTMLElement,
                )
                .map((entry) => entry.target);

            if (!visibleElements.length) {
                return;
            }

            visibleElements.forEach((element) => observer.unobserve(element));
            const visibleWipeElements = visibleElements.filter(
                (element) => element.dataset.footerReveal === "wipe",
            );
            const visibleRevealElements = visibleElements.filter(
                (element) => element.dataset.footerReveal !== "wipe",
            );

            if (visibleRevealElements.length) {
                gsap.to(visibleRevealElements, {
                    autoAlpha: 1,
                    y: 0,
                    duration: 0.8,
                    ease: "power3.out",
                    stagger: 0.1,
                    overwrite: "auto",
                });
            }

            if (visibleWipeElements.length) {
                gsap.to(visibleWipeElements, {
                    autoAlpha: 1,
                    clipPath: "inset(0 0% 0 0)",
                    duration: 0.9,
                    ease: "power3.inOut",
                    stagger: 0.15,
                    overwrite: "auto",
                });
            }
        }, { threshold: 0.15 });

        elements.forEach((element) => observer.observe(element));

        return () => {
            observer.disconnect();
            gsap.killTweensOf(elements);
            gsap.set(elements, { clearProps: "opacity,visibility,transform,clipPath" });
        };
    }, []);

    return null;
}
