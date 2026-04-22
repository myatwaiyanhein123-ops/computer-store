import { useEffect } from "react";
import { useRouter } from "next/router";

export default function Index() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/homepage");
  }, []);

  return null;
}

//this is root page for our website as soon as we run code if will run this code but the index.js is link to homepage.js it will always run the homepage.js firts