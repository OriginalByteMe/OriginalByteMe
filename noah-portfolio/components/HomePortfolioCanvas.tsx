"use client";

import { useEffect, useState } from "react";
import type { Spec } from "@json-render/core";
import { Renderer } from "@json-render/react";

import { registry } from "@/lib/jsonui/registry";

interface HomePortfolioCanvasProps {
  spec: Spec;
}

/** The only client chunk that owns json-render and the home component registry. */
export default function HomePortfolioCanvas({ spec }: HomePortfolioCanvasProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <>
      {!ready && <span hidden data-story-hydrating />}
      <Renderer spec={spec} registry={registry} />
    </>
  );
}
