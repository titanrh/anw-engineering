/** Shared by the pause control and the boot script (plain module: no 'use client'). */
export const MOTION_STORAGE_KEY = 'anw-motion'
export const MOTION_EVENT = 'anw:motion'

/**
 * Runs inline at the top of <body>, before anything paints, so a visitor who
 * paused animations never sees a loop start. Static string: no user input.
 */
export const motionBootScript = `try{if(localStorage.getItem('${MOTION_STORAGE_KEY}')==='paused')document.documentElement.dataset.motion='paused'}catch(e){}`
