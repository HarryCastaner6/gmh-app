 import { useEffect } from "react";
 
 interface CircleMetaData {
   name: string;
   description?: string | null;
   image_url?: string | null;
   current_members?: number;
   price_cents?: number;
 }
 
 export function useCircleMetaTags(circle: CircleMetaData | null) {
   useEffect(() => {
     if (!circle) return;
 
     const title = `${circle.name} | Get Myself Help`;
     const description = circle.description?.substring(0, 160) || `Join ${circle.name} on Get Myself Help`;
     const image = circle.image_url || "/lovable-uploads/0639ef58-5f95-4c2c-82ae-c62f2f688bf0.png";
 
     // Update document title
     const originalTitle = document.title;
     document.title = title;
 
     // Update or create meta tags
     const updateMeta = (property: string, content: string, isName = false) => {
       const attr = isName ? "name" : "property";
       let element = document.querySelector(`meta[${attr}="${property}"]`) as HTMLMetaElement;
       
       if (!element) {
         element = document.createElement("meta");
         element.setAttribute(attr, property);
         document.head.appendChild(element);
       }
       element.content = content;
     };
 
     // Open Graph
     updateMeta("og:title", title);
     updateMeta("og:description", description);
     updateMeta("og:image", image);
     updateMeta("og:type", "website");
     updateMeta("og:url", window.location.href);
 
     // Twitter Card
     updateMeta("twitter:card", "summary_large_image", true);
     updateMeta("twitter:title", title, true);
     updateMeta("twitter:description", description, true);
     updateMeta("twitter:image", image, true);
 
     // Description
     updateMeta("description", description, true);
 
     // Cleanup on unmount
     return () => {
       document.title = originalTitle;
     };
   }, [circle]);
 }