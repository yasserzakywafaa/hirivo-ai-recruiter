"use client";

import { DecodeText } from "@yasserzakywafaa/client-core/web/motion";

/** The server sends the plain title; in the browser it decodes into place once. */
const HeroTitle = ({ text }: { text: string }) => <DecodeText text={text} />;

export default HeroTitle;
