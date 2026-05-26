import java.io.*;

public class SimpleFile {
    public static void main(String[] args) {
        try {
            // Write to file
            FileWriter fw = new FileWriter("test.txt");
            fw.write("Hello Java");
            fw.close();

            // Read from file
            FileReader fr = new FileReader("test.txt");
            int i;
            while ((i = fr.read()) != -1) {
                System.out.print((char) i);
            }
            fr.close();

        } catch (Exception e) {
            System.out.println("Error");
        }
    }
}