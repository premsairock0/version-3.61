Player portraits
----------------
default.svg is an original generic vector illustration, deliberately not a real person.
For each verified, rights-cleared photo, add a local JPG, PNG or WebP here, then
update frontend/src/playerImages.json with the dataset ID and attribution:
{
  "8": {
    "path": "/players/8.jpg",
    "source": "https://source-page.example/",
    "author": "Photographer",
    "license": "License and link"
  }
}
Use the correct dataset ID (not a player name guess). Don't add unlicensed photos.
The included map is empty: no verified photo downloads succeeded in this environment.
An example candidate for Ben Stokes (ID 8) is:
https://commons.wikimedia.org/wiki/File:Ben_Stokes,_2013_(cropped).jpg
Dan Heap, cropped by Nev1, CC BY 2.0. Verify attribution and download before adding.
https://creativecommons.org/licenses/by/2.0/
Missing files automatically fall back to default.svg. No remote requests are required.
