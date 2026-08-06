"use client";

import { CSSProperties, useEffect, useState } from "react";
import Image, { StaticImageData } from "next/image";

import Elephant from "../../../assets/images/happy_elephant_with_water_bottle.webp";
import Fox from "../../../assets/images/dreaming_fox_with_a_pillow.webp";
import Giraffe from "../../../assets/images/dreaming_giraffe_with_a_pillow.webp";
import Penguin from "../../../assets/images/cute_penguin_with_a_fish.webp";
import Puppy from "../../../assets/images/cute_puppy_with_sparkling_eyes.webp";

export interface RandomImageProps {
  style?: CSSProperties;
}

type RandomImages = StaticImageData[];

const images: RandomImages = [Puppy, Penguin, Elephant, Fox, Giraffe];

const shuffleImages = (array: RandomImages) => {
  return array[Math.floor(Math.random() * array.length)];
};

const RandomImage = (props: RandomImageProps) => {
  const [randomImage, setRandomImage] = useState<StaticImageData | undefined>();

  useEffect(() => {
    const newRandomImage = shuffleImages(images);

    if (newRandomImage) {
      setRandomImage(newRandomImage);
    }
  }, []);

  if (!randomImage) {
    return;
  }

  return (
    <Image
      src={randomImage}
      alt={`Random Image`}
      // width="100%"
      // height="100%"
      style={props.style}
    />
  );
};

export default RandomImage;
