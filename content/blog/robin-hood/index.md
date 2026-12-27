+++
title = "Recompiling Robin Hood for the browser"
date = 2026-12-27
description = "Getting Robin Hood: Defender of the Crown running in WebAssembly, and figuring out why the game got harder as the frame rate went up."
[extra]
summary = "I made a 2003 Windows game run faster and accidentally made it harder."
+++

<link rel="stylesheet" href="comparison.css">
<link rel="stylesheet" href="article.css">
<script defer src="demos.js"></script>

I felt like replaying a game from my childhood: Robin Hood: Defender of the Crown, released for Windows in 2003. Finding a copy was easy enough, but I wasn’t too keen on running an executable from an abandonware site on my machine.

Around the same time, someone posted [Need for Speed Underground 2 running in a browser](https://news.ycombinator.com/item?id=50403052) on Hacker News. I figured I’d try the same thing.

This is probably where most reasonable people would’ve stopped and fired up a VM.

**[Play Robin Hood in your browser ↗](https://robinhood.kikos.dev/)**

## Getting it to run

Obviously, I didn’t have the source code. I had `DotC.exe`, a 32-bit x86 executable that expected to be running on Windows with DirectX 8.

I pointed [Amp](https://ampcode.com/) at the [Need for Speed port](https://github.com/th0mk/nfsu2-web) and asked what it would take to do something similar. Static recompilation seemed like a lot of work for someone who just wanted to play a game, so I figured I’d give emulation a shot first.

There’s a neat project called [Boxedwine](https://www.boxedwine.org/) that emulates an x86 CPU, runs Wine on top of it and can itself be compiled to WebAssembly.

I got the intro cinematic playing in a Chrome tab. And I could actually play the game! The mouse inputs were terrible and I was getting about 11 FPS¹ in the first mission, but it fucking worked.

<p class="note"><em>¹ Throughout this post, FPS refers to how many frames the game produces per second, regardless of how many the browser actually displays.</em></p>

## Getting to 30 FPS

I was hoping to get at least 30 FPS out of Boxedwine, so I fired up Chrome’s profiler to see where all the time was going.

Roughly a third of the samples were in WineD3D, Wine’s implementation of Direct3D, and another quarter were in Boxedwine itself.

Before ditching emulation altogether, I wanted to see how far I could get by bypassing WineD3D. I only had one game to worry about, so I could translate a handful of its Direct3D 8 calls directly to WebGL 2 and leave the rest to Wine.

My first attempt at handling 2D draws brought the frame rate down to 10 FPS. The first 3D implementation didn’t fare much better. In one ten-second CPU profile, the renderer spent over seven seconds asking WebGL what state it was in via `gl.getParameter()`.

A few iterations later, I was averaging 30–33 FPS in Sherwood Forest.

## Back to 10 FPS

Battles were probably the last place I expected the frame rate to drop back to 10 FPS. You’re looking at a map with a handful of figurines on it that occasionally spawn smaller versions of themselves.

<img loading="lazy" src="robin-battle-board.png" width="969" height="726" alt="Four figurines on a parchment map, with two miniature soldiers advancing across it">

Sherwood Forest was easy to benchmark. Start a new game, skip the cinematics and you’re there. To get into a battle I had to play through part of the campaign, and I wasn’t about to do that every time I wanted to try a change.

So I added support for importing and exporting saved games. Most of the time I spent playing at 11 FPS went into getting to places I wanted to come back to with a profiler. Slot 1 was for a battle, slot 2 for the campaign map.

That gave me a much shorter way to describe a benchmark to Amp: *Load slot 1, attack Footpaths and profile the battle.*

I ended up with a little Node.js script that played through those steps using Chrome’s DevTools Protocol. It used reference screenshots to figure out when it was safe to click its way through the campaign menus. It even knew to decline the tutorial.

<figure class="benchmark">
<video controls playsinline muted loop preload="metadata" width="640" height="480" poster="footpaths.jpg" src="footpaths-2x.mp4" aria-label="The benchmark script loads slot 1, attacks Footpaths and skips the tutorial."></video>
<figcaption><em>The battle benchmark at 2× speed, with idle time trimmed.</em></figcaption>
</figure>

For a battle that looked that simple, the game was issuing roughly 1,450 indexed draw calls per frame. Of the 237 calls that still went through WineD3D, 98% had one thing in common: specular lighting was enabled.

Once the WebGL renderer supported that lighting configuration, only four calls per frame fell back to WineD3D. The average frame rate in the battle benchmark went up by about 50%.

## Getting rid of WineD3D

I was now maintaining a partial implementation of Direct3D 8 just to play one game.

There wasn’t much left to implement, so I replaced WineD3D altogether.

`DotC.exe` imports `Direct3DCreate8` from `d3d8.dll`, so I gave it my own `d3d8.dll`. It forwarded the game’s calls to WebAssembly, with WebGL 2 handling the rendering. For the first time, the renderer had the WebGL context to itself.

By then the battle benchmark was averaging about 55 FPS on my 3060 Ti. Between getting rid of the overhead of sharing graphics state with Wine and batching draw calls, that went up to 124 FPS.

## Recompiling Robin Hood

At 124 FPS I was reasonably happy with the performance. I was still curious whether I could get rid of Boxedwine entirely.

Some of the more expensive routines, like matrix multiplication and skeletal animation, were already running as WebAssembly. Boxedwine was still emulating an x86 CPU to execute the rest of `DotC.exe`.

I ended up adapting the [static recompiler from the Need for Speed port](https://github.com/th0mk/nfsu2-web). It translates x86 instructions into C, which Emscripten can then compile to WebAssembly.

What I like about this approach is that I don’t have to know what a function does to compile it. The generated code keeps track of the x86 registers and preserves the game’s memory layout. As far as the game is concerned, everything is still at the addresses it expected in 2003.

Getting rid of Boxedwine also meant getting rid of Wine, which up until then had been doing a lot more than rendering. Every time the game opened a file, allocated memory, read the mouse position or asked what time it was, it was calling into Windows.

I was curious how much of Windows it actually needed.

I ended up with 5,592 statically translated functions, a handful of browser APIs pretending to be Windows and a game that ran without an emulator. The campaign map was now running at over 250 FPS.

## Please tell Gil!

Among the debug messages left in `DotC.exe` are a few references to a guy named Gil.

```text
dotcInfoCenter.c: NO PREVIOUS ACTION SEQUENCE! Please tell Gil!

dvNTreeTrk.c: Unsupported feature - trying to tween two channels at once. See Gil

dotcMgStateOFB.c:  Gil made a wrong assumption that only player will play ofb as a result of attacking PJ's home county
```

[Gil Carmel](https://gamefaqs.gamespot.com/ps2/477506-robin-hood-defender-of-the-crown/credit) was one of the five programmers at Cinemaware.

What’s particularly funny about that last message is that I actually lost a campaign to another lord beating me to Prince John’s castle. The game abruptly cut to an ending cinematic with no explanation whatsoever. I had no idea that was a [legitimate way to lose the game](https://gamefaqs.gamespot.com/pc/447192-robin-hood-defender-of-the-crown/faqs/43452). I’m now wondering how many times that happened to me as a kid.

All three logging functions in the release build consist of a single `ret` instruction, so I have no idea if anyone ever told Gil.

## Counting arrows

Back in Sherwood Forest, the convoy I was supposed to ambush was moving at roughly the same speed as before. The archers, on the other hand, were firing a lot faster.

This is where I left Robin standing still and started counting arrows. I tracked one rider’s `bFireEvent` flag over the same seven seconds of the encounter at two different frame rates. At 60 FPS he fired three times. At 208 FPS he fired nine.

The rider’s script added one to a variable called `nTime` every frame. Once `nTime` reached `nFireRate` (130 for this rider), he’d fire and the script would reset `nTime` to a random integer between −30 and 0, inclusive.

That gave me 130 to 160 **frames** before the next arrow. At 60 FPS that was somewhere between 2.17 and 2.67 seconds. At 208 FPS I had less than 800 milliseconds.

I wanted to keep rendering uncapped, so I changed the cooldown to use elapsed time. In pseudocode, the diff looks like this:

```diff
- nTime++;
+ nTime += deltaTime * 60;

  if (nTime >= nFireRate) {
      fire();
      nTime = randomInt(-30, 0);
  }
```

`deltaTime` is the time in seconds since the previous frame. At 120 FPS, for instance, that works out to adding half a unit per frame. `nTime` is an integer, so the actual implementation saves the fractional part and carries it over to the next frame.

Why 60? I have no idea what frame rate the developers were targeting in 2003. I just used the 60 FPS run as a reference. When I repeated the seven-second test at 30 and 228 FPS, the rider fired three times in both runs. Good enough.

## `0` is a perfectly valid time

Every now and then I’d get to the campaign map and Robin’s face would be frozen. The camera wouldn’t zoom in either. Sometimes all it took to fix both was a page refresh.

The game measures elapsed time in whole milliseconds. When an animation starts, it stores the current time so it can work out how long the animation has been running. It also uses a start time of zero to mean the timer has stopped, in which case it doesn’t bother checking the clock.

I suspect that in 2003 the game never got around to starting its first animation timer in under a millisecond. In the browser it occasionally managed to do just that. The clock still read zero, so as far as the game was concerned, the timer it had just started was stopped.

I could make it happen every time by having `performance.now()` return the same value throughout startup. Changing the timer’s start time from 0 to 1 in memory was enough to get Robin’s face moving again. I ended up starting the game’s clock at 1 ms.

## Widescreen

Up until this point, I’d been playing at 640 × 480. With performance no longer much of a concern, I figured I could afford a few more pixels.

The original game already supported higher resolutions. You could even set a widescreen resolution in `config.ini`, although that would just stretch the image. There’s actually a [community fix](https://community.pcgamingwiki.com/files/file/3322-robin-hood-defender-of-the-crown-fov-fix/) for that.

In my case, I had my own renderer, so I figured I could just widen the projection in WebGL.

By the time WebGL gets a draw call, however, the game has already decided which objects the camera can see. This is called frustum culling. I could widen the projection all I wanted, but it wouldn’t bring back the trees the game had already decided were off screen.

I widened the area the game checked for visible objects as well. The HUD and mouse coordinates stayed within the original 4:3 area in the middle of the screen, so the extra scenery on either side is purely cosmetic.

<iframe class="wide" src="sherwood.html" title="Sherwood Forest widescreen comparison"></iframe>

## The grass

The funny thing about cranking up the resolution to 2560 × 1440 is that you get a really sharp outline of a castle sitting on a blurry green carpet.

For all the neural networks I used to upscale the textures, what made the biggest difference to the grass was a [rendering trick from the ’90s](http://zx.net.nz/mirror/unreal.epicgames.com/Texture.htm) called detail mapping. The upscaled texture supplies the color. For the finer detail, the renderer tiles a second texture over it: a 256 × 256 gray square with 18,000 strokes drawn at random in JavaScript.

<a href="grass-four.png"><img loading="lazy" src="grass-four.png" width="1084" height="1280" alt="The original grass, the AI-upscaled texture, the generated strokes in grayscale and the final result"></a>

The trouble was that the grass and the road shared a texture. If I tiled those strokes across the whole thing, I’d have grass growing in the middle of the road. Do the same with gravel and I’d have gravel all over the field.

I needed a mask to tell the shader where to apply each pattern. The color of the ground itself was a pretty good clue, so I had the shader generate the mask on the fly. The greener the pixel, the more grass and the less gravel it got.

<iframe class="grass" src="grass-slider.html" title="One mask to rule them all: how the shader blends grass and gravel"></iframe>

I also ran the upscaled terrain and stone textures through [PBRify](https://github.com/Kim2091/PBRify_Remix) to generate normal maps so the lighting could pick up the bumps in the ground and castle walls. At one point I had 111 MB of HD textures and **178 MB of bumps**.

## Just A little more depth

If you look at the foot of the castle walls, you’ll notice the ground gets a little darker where it meets the stone. That’s screen-space ambient occlusion (SSAO).

The game already had a depth buffer, which it used to determine which objects were in front of others. Conveniently, it cleared that buffer between drawing the world and drawing the UI.

Just before letting the game clear it, I ran a fullscreen shader that sampled the depth of 16 neighboring pixels to estimate how much ambient light was being blocked at each pixel. The shader itself just drew black at varying levels of opacity.

<iframe class="castle" src="castle-inline.html" title="The castle before shading, the shader’s black overlay on white, and the two combined"></iframe>

<p class="caption" id="campaign-map"><em>The campaign map at 640 × 480 with the original graphics, and at 2560 × 1440 with enhanced graphics enabled.</em></p>

<figure class="campaign-map">
  <div>
    <img loading="lazy" src="map-enhanced.webp" width="1368" height="576" alt="Enhanced map with grass, gravel, leafy trees and detailed stone walls">
    <img loading="lazy" src="map-original.webp" width="456" height="192" alt="Original campaign map with a road through a smooth green field">
    <input type="range" value="50" aria-label="Compare maps: slide left for enhanced, right for original" oninput="this.parentElement.style.setProperty('--split', this.value + '%')">
  </div>
  <figcaption><a href="map-original.webp">Original</a> <a href="map-enhanced.webp">Enhanced</a></figcaption>
</figure>

---

I deliberately stopped short of finishing a campaign while working on the port. I figured if I was going to spend days making a 23-year-old game nicer to play, I might as well beat it on the nicer version.
