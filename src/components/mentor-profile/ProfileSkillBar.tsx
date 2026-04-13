 interface ProfileSkillBarProps {
   level: number; // 1-10
 }
 
 export const ProfileSkillBar = ({ level }: ProfileSkillBarProps) => {
   const bars = 10;
   return (
     <div className="flex gap-[2px]">
       {Array.from({ length: bars }).map((_, i) => (
         <div
           key={i}
           className={`w-[4px] h-4 rounded-sm ${
             i < level ? "bg-gmh-amber" : "bg-gray-300"
           }`}
         />
       ))}
     </div>
   );
 };