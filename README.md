# NucleAI

NucleAI provides an intuitive UI for creating, previewing, and managing structured reports, supported by a streamlined backend and a shared schema layer for type-safe communication. NucleAI was created to support startups or small companies who are in the process of getting started with setting up nuclear reactors. Because of the many legislative restrictions and the struggles with getting licensing from the NRC, this AI is able to help with the writing process of specific documents such as a Safety Analysis Report (SAR). NucleAI breaks down all the different components of an SAR that need to be written, as well as AI assistance for each step to streamline the legislative process of setting up a nuclear reactor. After all, if we have nuclear reactors but cannot easily set them up, how do we generate power? 
NucleAI's goal is to strip away the struggles that come with the legislative process and focus only on the energy. 

Features:
- Modern React Frontend  
- Express Backend  
- Shared Schema Layer  
- Report Workflow Tools  

## Tech Stack
React, Vite, Tailwind, Express, TypeScript.

## How to use NucleAI
Because I had problems with setting up API keys and having to input my personal key while running it locally, I decided to host it on an external server. To access my project, visit this site: 
https://nucleai.onrender.com 
It may take some time for the website to inititialize, but otherwise will work as usual. 
If you are in the middle of creating a report and want to restart, you can just reload the page or open the page in a new tab. 

## The website 
Each tab on my website serves a distinct role in the overall workflow of creating and managing AI-generated reports. The Dashboard acts as the central hub where users can view their existing reports and quickly navigate to other parts of the system. The Create Report page is where users begin drafting new reports by providing inputs that the AI will use to generate content, while the Edit Report page allows users to return to previously created reports and revise or regenerate sections as needed. Once a report has been written, the Preview page displays a polished, formatted version of the content, giving users a clear view of what the final document will look like before exporting or sharing it. The Show Report page provides a static, read-only view of any saved report, functioning as an archive viewer for completed work. Additionally, the References page offers guidance, examples, and supporting information to help users understand how to structure their inputs and make the most of the platform. Finally, a Not Found page appears when users navigate to an invalid route, ensuring a smooth and user-friendly experience even in error cases.

## Youtube Link!
https://youtu.be/vdlVQkwbk18