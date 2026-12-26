//! The host writes time-sorted triples (ms, x, y) once per beatmap.
//! We sample the trace by absolute time so seeking never requires replaying frames.
#![no_std]

#[panic_handler]
fn panic(_: &core::panic::PanicInfo) -> ! {
    core::arch::wasm32::unreachable()
}

type Point = [f32; 3];
const LIMIT: usize = 100_000;
const SAMPLES: usize = 64;
static mut NOTES: [Point; LIMIT] = [[0.; 3]; LIMIT];
static mut TRAIL: [[f32; 2]; SAMPLES] = [[0.; 2]; SAMPLES];

#[no_mangle]
pub fn notes() -> *mut Point {
    (&raw mut NOTES).cast()
}

#[no_mangle]
pub fn trail() -> *mut [f32; 2] {
    (&raw mut TRAIL).cast()
}

#[no_mangle]
pub fn capacity() -> usize {
    LIMIT
}

#[no_mangle]
pub fn samples() -> usize {
    SAMPLES
}

// Ease into each hit with a small perpendicular arc, alternating its direction.
fn interpolate(a: Point, b: Point, time: f32, side: f32) -> [f32; 2] {
    let t = ((time - a[0]) / (b[0] - a[0]).max(1.)).clamp(0., 1.);
    let ease = t * t * (3. - 2. * t);
    let arc = side * t * (1. - t) * 0.46;
    let dx = b[1] - a[1];
    let dy = b[2] - a[2];
    [a[1] + dx * ease - dy * arc, a[2] + dy * ease + dx * arc]
}

// Return the first upcoming object for the overlay, including after a seek.
#[no_mangle]
pub fn trace(time: f32, count: usize) -> usize {
    if count == 0 || count > LIMIT {
        return 0;
    }
    // Buffers are disjoint, private to this single-threaded WASM instance.
    // The host only accesses them between calls.
    let notes = unsafe { core::slice::from_raw_parts(notes(), count) };
    let output = unsafe { core::slice::from_raw_parts_mut(trail(), SAMPLES) };
    let next = notes.partition_point(|n| n[0] <= time);
    let mut i = next;
    for (j, xy) in output.iter_mut().enumerate() {
        let at = time - j as f32 * 5.;
        while i > 0 && notes[i - 1][0] > at {
            i -= 1;
        }
        let a = notes[i.saturating_sub(1)];
        let b = notes[i.min(count - 1)];
        *xy = interpolate(a, b, at, if i % 2 == 0 { 1. } else { -1. });
    }
    next
}
