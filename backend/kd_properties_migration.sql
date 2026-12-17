-- Run this once in MySQL Workbench after selecting the kd_properties database.
ALTER TABLE properties ADD COLUMN area DECIMAL(10,2) NULL AFTER image;
ALTER TABLE properties ADD COLUMN bedrooms INT NULL AFTER area;
ALTER TABLE enquiries ADD COLUMN customer_id INT NULL AFTER property_id;
ALTER TABLE enquiries ADD CONSTRAINT fk_enquiries_customer FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE SET NULL;

-- The enquiry status enum used by the application is Pending, Contacted, Completed.
ALTER TABLE enquiries MODIFY status ENUM('Pending','Contacted','Completed') DEFAULT 'Pending';
