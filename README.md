## This is a NodeJS Express playgound

`index`: index files with important library usages.
<br/>
`examples`: sample implementation examples using basic NodeJs features.
<br/>
`server`: sample files for various routing implementions.
<br>
<br>
For file upload
    
    curl -X POST http://localhost:3000/upload -F "file=@file.txt"


Run `node <filename>` to execute any spefic sample implementation.
<br>
<br>
### Steps to execute:
#### Configure MongoDB db (Add variables)
Create .env file and add the following values:
<br>

    MONGO_URI=mongodb://<username>:<password>@localhost:27017/dbname?authSource=admin
    
    DBPORT=27017 // Default MongoDB port
    HOST=localhost // Database server address
    USER=<user> // MongoDB username
    PASSWORD=<password> // Database password
    DATABASE=<dbname> // Name of the database

#### Setup DB
Run MongoDB instance in a container (docker-compose.yml)

    docker compose up -d

Stop the container using

    docker compose down

#### Start the server

    node server.js


#### Run DB Operations
Add seed data

    node seed.js

