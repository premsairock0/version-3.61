const seed = {
 SRH:[4015,'Abhishek Sharma|Aniket Verma|Brydon Carse*|Eshan Malinga*|Harsh Dubey|Heinrich Klaasen*|Ishan Kishan|Khaleel Ahmed|Krains Fuletra|Nathan Ellis*|Nitish Kumar Reddy|Pat Cummins*|Praful Hinge|Sakib Hussain|Salil Arora|Shivang Kumar|Smaran Ravichandran|T. Natarajan'],
 RCB:[1415,'Abhinandan Singh|Bhuvneshwar Kumar|Devdutt Padikkal|Jacob Duffy*|Jitesh Sharma|Jordan Cox*|Josh Hazlewood*|Kanishk Chouhan|Krunal Pandya|Nuwan Thushara*|Phil Salt*|Rajat Patidar|Rasikh Dar|Romario Shepherd*|Suyash Sharma|Tim David*|Venkatesh Iyer|Vicky Ostwal|Virat Kohli|Yash Dayal'],
 CSK:[2805,'Akeal Hosein*|Anshul Kamboj|Ayush Mhatre|Dewald Brevis*|Gurjapneet Singh|Jack Edwards*|Jamie Overton*|Kartik Sharma|Liam Livingstone*|Mukesh Choudhary|Noor Ahmad*|Rahul Chahar|Ramakrishna Ghosh|Ruturaj Gaikwad|Sanju Samson|Sarfaraz Khan|Shivam Dube|Shreyas Gopal|Urvil Patel'],
 MI:[3260,'Arshdeep Singh|Ashwani Kumar|Corbin Bosch*|Jasprit Bumrah|Mitchell Santner*|Naman Dhir|Quinton de Kock*|Raghu Sharma|Raj Angad Bawa|Rohit Sharma|Ryan Rickelton*|Shardul Thakur|Sherfane Rutherford*|Suryakumar Yadav|Tilak Varma|Will Jacks*']
};
export const makeTeams=()=>Object.fromEntries(Object.entries(seed).map(([id,[purse,names]])=>[id,{id,purse,squad:names.split('|').map(n=>({name:n.replace('*',''),overseas:n.endsWith('*'),price:null,retained:true}))}]));
