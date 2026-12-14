+++
title = "Résumé · RFC RD-01"
description = "Riadh Daghmoura’s résumé in RFC form: distributed execution and storage at Inngest, real-time systems in Elixir, selected writing and contact details."
template = "resume.html"
aliases = ["experience/", "resume/"]
[extra]
card = "social/resume.png"
+++

<section id="top">
<header>
  <span>Independent Submission<br>Request for Comments: RD-01<br>Category: Informational</span>
  <span>R. Daghmoura<br>Inngest<br>December 2026</span>
</header>

# Riadh Daghmoura<br>Distributed Systems Engineer

## Abstract

I work on the part of Inngest that remembers where a function left off, whether it resumes a second later or three months later on a different machine. Before that, I built real-time systems in Elixir.

## Status of This Memo

The latest version of this résumé is available at [kikos.dev/about](https://kikos.dev/about/). Comments and corrections are welcome by [email](mailto:dag.riadh@gmail.com).

## Table of Contents

<nav aria-label="Table of contents">
  <a href="#s1" data-page="1">1. Current Work</a>
  <a href="#s2" data-page="2">2. Previous Work</a>
  <a href="#s3" data-page="2">3. Security Considerations</a>
  <a href="#s4" data-page="2">4. Informative References</a>
  <a href="#author" data-page="2">Author’s Address</a>
</nav>

## [1.  Current Work](#s1) {#s1}

### [1.1.  Inngest](#s11) *May 2025 – present* {#s11}

A workflow can run for months. How do you move its state to a different database without waiting for it to finish? That’s one of the problems I’m working on.

Another was figuring out why we kept reading the same data from Redis. Every step needed the original event, but the event never changed. I built a gRPC proxy that cached it along with step results. Redis reads fell by 67% [[1]](#ref1).

I also built an S3-backed block store for workflows waiting on an event or a timeout. On the other side of that problem, I led the work to speed up event matching. Our benchmark of 10,000 CEL expressions ran about 80 times faster.

<footer><span>Daghmoura</span><span>Informational</span><span>[Page 1]</span></footer>
</section>

<section>
<header><a href="#top">RFC RD-01</a><span>Riadh Daghmoura</span><span>December 2026</span></header>

## [2.  Previous Work](#s2) {#s2}

### [2.1.  Candidate.ly](#s21) *Nov 2023 – Apr 2025* {#s21}

As a senior software engineer, I led the move from JavaScript to TypeScript. I cut the bundle from 19 MB to 5 MB by splitting code by route and moving icons and images out of JavaScript.

### [2.2.  oVice](#s22) *Nov 2021 – Dec 2023* {#s22}

I worked on the WebRTC signaling that let you hear someone as you walked up to them in a virtual office. I also helped move our API from Laravel to a distributed Elixir cluster and wrote about two production incidents [[2]](#ref2) [[3]](#ref3).

### [2.3.  Business & AI](#s23) *Dec 2020 – Jun 2021* {#s23}

I built a crawler that kept over two million vehicle listings up to date and wrote a replicator for SQL Server and Postgres.

### [2.4.  Paypos Tunisie](#s24) *Aug – Dec 2019* {#s24}

I built an internal alerting app as an intern, then stayed on as a freelancer to work on real-time device tracking.

### [2.5.  ISSAT Sousse](#s25) *2016 – 2021* {#s25}

I earned my software engineering degree here. Along the way I wrote a [ray tracer in Rust](@/blog/wasm-raytracer/index.md) and got it running in a browser.

## [3.  Security Considerations](#s3) {#s3}

The author’s address is public. Readers SHOULD NOT send production credentials when describing a bug.

## [4.  Informative References](#s4) {#s4}

<dl>
  <dt id="ref1">[1]</dt><dd>Daghmoura, R., “<a href="https://www.inngest.com/blog/redis-stateful-caching">How We Cut Redis Read Operations by 67% with a Stateful Caching Proxy</a>”, Inngest, March 2026.</dd>
  <dt id="ref2">[2]</dt><dd>Daghmoura, R., “<a href="https://medium.com/ovice/postgres-in-anger-9387051d59d">Postgres in anger</a>”, oVice, September 2022.</dd>
  <dt id="ref3">[3]</dt><dd>Daghmoura, R., “<a href="https://medium.com/ovice/swoosh-crashes-ad7073dbe2b4">Swoosh crashes</a>”, oVice, September 2022.</dd>
</dl>

## [Author’s Address](#author) {#author}

<address>
  Riadh Daghmoura<br>Sousse, Tunisia<br><br>
  Email: <a href="mailto:dag.riadh@gmail.com">dag.riadh@gmail.com</a><br>
  URI: &nbsp; <a href="https://kikos.dev/">https://kikos.dev/</a><br>
  Code: &nbsp;<a href="https://github.com/KiKoS0">https://github.com/KiKoS0</a>
</address>
<footer><span>Daghmoura</span><span>Informational</span><span>[Page 2]</span></footer>
</section>
