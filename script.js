// ================================
// DECLARE EVERYTHING FIRST
// ================================
const letters1 = document.querySelectorAll("#text1 span")
const letters2 = document.querySelectorAll("#text2 span")

const tl = gsap.timeline()

// ================================
// STEP 1
// Hammer swings in from top right
// at 45 degree angle
// ================================
tl.to("#gavel-wrapper", {
  top: "25%",
  right: "35%",
  rotation: -45,
  duration: 0.5,
  ease: "power3.in"
})

// ================================
// STEP 2
// Final slam into center
// ================================
tl.to("#gavel-wrapper", {
  top: "33%",
  right: "42%",
  duration: 0.15,
  ease: "power4.in"
})

// ================================
// STEP 3
// Impact flash
// ================================
tl.to("#impact-point", {
  opacity: 1,
  scale: 14,
  duration: 0.12,
  ease: "power2.out"
})

tl.to("#impact-point", {
  opacity: 0,
  scale: 0,
  duration: 0.2
})

// ================================
// STEP 4
// First sentence bursts from center
// ================================
tl.fromTo(letters1,
  {
    opacity: 0,
    scale: 0,
    x: 0,
    y: 0
  },
  {
    opacity: 1,
    scale: 1,
    duration: 0.5,
    stagger: {
      each: 0.04,
      from: "center"
    },
    ease: "back.out(2.5)"
  }
)

// ================================
// STEP 5
// Hold so user reads it
// ================================
tl.to({}, { duration: 0.8 })

// ================================
// STEP 6
// Hammer pulls back up top right
// ================================
tl.to("#gavel-wrapper", {
  top: "-350px",
  right: "-350px",
  rotation: -45,
  duration: 0.4,
  ease: "power2.out"
})

// ================================
// STEP 7
// First sentence VANISHES
// clean fade no zoom
// ================================
tl.to(letters1, {
  opacity: 0,
  duration: 0.4,
  stagger: {
    each: 0.02,
    from: "center"
  },
  ease: "power1.in"
})

// ================================
// STEP 8
// Short pause screen is empty
// ================================
tl.to({}, { duration: 0.3 })

// ================================
// STEP 9
// Hammer swings in AGAIN
// second 45 degree hit
// ================================
tl.to("#gavel-wrapper", {
  top: "25%",
  right: "35%",
  rotation: -45,
  duration: 0.5,
  ease: "power3.in"
})

// ================================
// STEP 10
// Final slam second hit
// ================================
tl.to("#gavel-wrapper", {
  top: "33%",
  right: "42%",
  duration: 0.15,
  ease: "power4.in"
})

// ================================
// STEP 11
// Second impact flash
// ================================
tl.to("#impact-point", {
  opacity: 1,
  scale: 14,
  duration: 0.12,
  ease: "power2.out"
})

tl.to("#impact-point", {
  opacity: 0,
  scale: 0,
  duration: 0.2
})

// ================================
// STEP 12
// Second sentence bursts from center
// ================================
tl.fromTo(letters2,
  {
    opacity: 0,
    scale: 0,
    x: 0,
    y: 0
  },
  {
    opacity: 1,
    scale: 1,
    duration: 0.5,
    stagger: {
      each: 0.04,
      from: "center"
    },
    ease: "back.out(2.5)"
  }
)

// ================================
// STEP 13
// Hammer goes back offscreen
// ================================
tl.to("#gavel-wrapper", {
  top: "-350px",
  right: "-350px",
  duration: 0.4,
  ease: "power2.in",
  delay: 0.3
})

// ================================
// STEP 14
// Hold so user reads sentence
// ================================
tl.to({}, { duration: 1.2 })

// ================================
// STEP 15
// Second sentence ZOOMS OUT
// letters fly off screen
// ================================
tl.to(letters2, {
  scale: 15,
  opacity: 0,
  duration: 0.6,
  stagger: {
    each: 0.02,
    from: "random"
  },
  ease: "power3.in"
})

// ================================
// STEP 16
// Screen fades white
// ================================
tl.to("#intro-screen", {
  opacity: 0,
  duration: 0.4
})

// ================================
// STEP 17
// Remove intro load homepage
// ================================
tl.call(() => {
  document.getElementById("intro-screen")
    .style.display = "none"
  //window.location.href = "/"
})